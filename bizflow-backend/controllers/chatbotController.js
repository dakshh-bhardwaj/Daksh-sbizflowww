const db = require("../database/db");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// ================================
// Gemini AI Setup
// ================================
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyAWLmCTm_LjiH9OkpD0MROdTtnEMkdXYRQ";
let genAI = null;
let chatModel = null;

try {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  chatModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
  console.log("✅ Gemini AI initialized successfully");
} catch (err) {
  console.warn("⚠️ Gemini AI not available, falling back to basic responses");
}

// ================================
// Business Data Helpers
// ================================
async function getBusinessContext() {
  try {
    const [inventory] = await db.promise().query("SELECT name, quantity, price FROM sku_items ORDER BY quantity ASC LIMIT 10");
    const [topSelling] = await db.promise().query(
      "SELECT item_name, SUM(quantity) as total_qty FROM transactions GROUP BY item_name ORDER BY total_qty DESC LIMIT 5"
    );
    const [recentTransactions] = await db.promise().query(
      "SELECT item_name, quantity, amount, date FROM transactions ORDER BY date DESC LIMIT 5"
    );
    const [revenue] = await db.promise().query(
      "SELECT SUM(amount) as total_revenue FROM transactions"
    );

    return `
BUSINESS DATA CONTEXT (BizFlow):
- Inventory (top 10 lowest stock): ${JSON.stringify(inventory)}
- Top Selling Items: ${JSON.stringify(topSelling)}
- Recent Transactions: ${JSON.stringify(recentTransactions)}
- Total Revenue: ₹${revenue[0]?.total_revenue || 0}
    `.trim();
  } catch (err) {
    console.error("Error fetching business context:", err);
    return "Business data temporarily unavailable.";
  }
}

// ================================
// Chat Sessions (per socket)
// ================================
const chatSessions = new Map();

async function processMessage(message, socketId) {
  // Try Gemini AI first
  if (chatModel) {
    try {
      // Get or create chat session for this socket
      let chatSession = chatSessions.get(socketId);

      if (!chatSession) {
        const businessContext = await getBusinessContext();
        const systemPrompt = `You are **BizFlow AI**, a smart, professional business assistant embedded in the BizFlow platform.

Your capabilities:
1. Answer ANY general knowledge question (like a regular AI assistant)
2. Provide business insights using the real data below
3. Give advice on business strategy, marketing, finance, operations
4. Help with calculations, analysis, and decision-making
5. Be conversational, helpful, and concise

${businessContext}

FORMATTING RULES:
- Use **bold** for emphasis
- Use bullet points (•) for lists
- Keep responses concise but thorough (2-4 paragraphs max)
- Use emojis sparingly for friendliness
- For business data questions, always reference the actual data provided
- For general questions, answer like a knowledgeable AI assistant
- If asked about something outside your data, answer using your general knowledge`;

        chatSession = chatModel.startChat({
          history: [
            { role: "user", parts: [{ text: "System instructions: " + systemPrompt }] },
            { role: "model", parts: [{ text: "Understood! I'm BizFlow AI, ready to help with business insights and any questions. How can I assist you today? 🚀" }] },
          ],
        });
        chatSessions.set(socketId, chatSession);
      }

      const result = await chatSession.sendMessage(message);
      const responseText = result.response.text();

      return {
        type: "text",
        message: responseText,
        suggestions: generateSuggestions(message),
      };
    } catch (err) {
      console.error("Gemini AI error:", err);
      // Fall through to basic responses
    }
  }

  // Fallback: basic intent-based response
  return basicResponse(message);
}

function generateSuggestions(message) {
  const lower = message.toLowerCase();
  if (lower.includes("inventory") || lower.includes("stock")) {
    return ["Low stock alerts", "Top selling items", "Total revenue"];
  }
  if (lower.includes("sales") || lower.includes("revenue")) {
    return ["Sales trends", "Show inventory", "Recent transactions"];
  }
  return ["Show inventory", "Sales insights", "Help me with something"];
}

// ================================
// Basic Fallback Responses
// ================================
function basicResponse(message) {
  const lower = message.toLowerCase();

  if (lower.match(/\b(hi|hello|hey|greetings)\b/)) {
    return {
      type: "text",
      message: "👋 Hello! I'm **BizFlow AI**, your smart business assistant. I can help with inventory, sales, transactions, and general questions. What would you like to know?",
      suggestions: ["Show inventory", "Sales insights", "Help"],
    };
  }

  if (lower.includes("help")) {
    return {
      type: "text",
      message: "I can help with:\n\n• **Inventory** – stock levels, low stock alerts\n• **Sales** – top/least selling items, revenue\n• **Transactions** – recent activity, trends\n• **General questions** – ask me anything!\n\nNote: For full AI capabilities, ensure the Gemini API key is configured.",
      suggestions: ["Show inventory", "Top selling items", "Total revenue"],
    };
  }

  return {
    type: "text",
    message: "🤔 I'm running in basic mode. For full AI assistant capabilities, please configure the Gemini API key. In the meantime, try asking about **inventory**, **sales**, or **transactions**!",
    suggestions: ["Help", "Show inventory", "Sales insights"],
  };
}

// Cleanup session on disconnect
function clearSession(socketId) {
  chatSessions.delete(socketId);
}

module.exports = { processMessage, clearSession };
