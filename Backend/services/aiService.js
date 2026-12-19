const { GoogleGenerativeAI } = require('@google/generative-ai');

async function extractProcurementIntent(rawText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key') {
    const costMatch = rawText.match(/\$([0-9,]+)/);
    const estimatedCost = costMatch ? parseInt(costMatch[1].replace(/,/g, ''), 10) : 2500;
    const qtyMatch = rawText.match(/(\d+)\s+(?:macbooks?|laptops?|licenses?|monitors?|units?|seats?)/i);
    return {
      intentType: 'PROCUREMENT_REQUEST',
      item: rawText.slice(0, 60).trim() + '...',
      quantity: qtyMatch ? parseInt(qtyMatch[1], 10) : 1,
      estimatedCost,
      vendorName: rawText.toLowerCase().includes('quicktech') ? 'QuickTech Supplies' : 'Dell Enterprise',
      department: rawText.toLowerCase().includes('marketing')
        ? 'Marketing'
        : rawText.toLowerCase().includes('operations')
        ? 'Operations'
        : 'Engineering',
      urgency: rawText.toLowerCase().includes('urgent') ? 'HIGH' : 'MEDIUM',
      justification: rawText.slice(0, 140),
    };
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `Extract procurement details from the following request. Return ONLY valid JSON with keys:
intentType (string), item (string), quantity (number), estimatedCost (number), vendorName (string), department (Engineering | Marketing | Operations), urgency (LOW | MEDIUM | HIGH), justification (string).
Request: "${rawText}"`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

module.exports = { extractProcurementIntent };