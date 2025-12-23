
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const verifyIdentity = async (idBase64: string, faceBase64: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: "Analyze the ID document and the person's face. Verify if they match and extract Name, ID Number, and Expiry Date. Return JSON format." },
        { inlineData: { data: idBase64, mimeType: "image/jpeg" } },
        { inlineData: { data: faceBase64, mimeType: "image/jpeg" } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          match: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER },
          extractedName: { type: Type.STRING },
          idNumber: { type: Type.STRING },
          error: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const auditMedicalClaim = async (prescriptionBase64: string, claimDetails: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: `Medical Auditor: Analyze this prescription and the claim request: ${claimDetails}. 
                 1. Is the handwriting matching the claim? 
                 2. Is the treatment standard for the diagnosis?
                 3. Detect potential fraud. Return status Approved or Manual_Review.` },
        { inlineData: { data: prescriptionBase64, mimeType: "image/jpeg" } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING },
          reason: { type: Type.STRING },
          detectedProcedures: { type: Type.ARRAY, items: { type: Type.STRING } },
          fraudRisk: { type: Type.NUMBER }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const runAccountingAudit = async (journalEntries: any[], accounts: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: `System Auditor: Analyze the following accounting data for risks, duplicates, or logic errors. 
          Journal Entries: ${JSON.stringify(journalEntries)}
          Chart of Accounts: ${JSON.stringify(accounts)}
          Provide structured audit findings including Risk Level and specific account anomalies.` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          anomalies: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Fraud, Duplicate, LogicError, or Warning" },
                message: { type: Type.STRING },
                riskScore: { type: Type.NUMBER }
              }
            }
          },
          summary: { type: Type.STRING },
          overallHealthScore: { type: Type.NUMBER }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateAccountingAdvice = async (transactions: any[]) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these insurance transactions for risks or anomalies: ${JSON.stringify(transactions)}`,
  });
  return response.text;
};
