
import { GoogleGenAI } from "@google/genai";
import { Client } from "../types";

const getEnvVar = (key: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return '';
};

const apiKey = getEnvVar('API_KEY');
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateFollowUpEmail = async (client: Client): Promise<string> => {
  if (!ai) return "Σφάλμα: Λείπει το API Key του Gemini.";

  try {
    const prompt = `
      Είσαι ο προσωπικός βοηθός ενός πλαστικού χειρουργού.
      Γράψε ένα ευγενικό, επαγγελματικό και σύντομο email στα Ελληνικά για τον παρακάτω πελάτη.
      
      Όνομα: ${client.name}
      Ενδιαφέρον για: ${client.procedureInterest}
      Τρέχουσα Κατάσταση (Stage): ${client.stage}
      Σημειώσεις: ${client.notes}

      Αν η κατάσταση είναι "Νέος", καλωσόρισε τον και πρότεινε ραντεβού.
      Αν η κατάσταση είναι "Προχωράει", ρώτα αν έχει απορίες για την επέμβαση.
      Αν η κατάσταση είναι "Έκλεισε", ευχαρίστησε τον.
      Αν η κατάσταση είναι "Δεν ενδιαφέρεται", ευχαρίστησε τον για το χρόνο του ευγενικά.
      
      Μην βάλεις θέμα (Subject), μόνο το κυρίως κείμενο.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Δεν ήταν δυνατή η δημιουργία κειμένου.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Προέκυψε σφάλμα κατά την επικοινωνία με το AI.";
  }
};

export const analyzeClientNotes = async (notes: string): Promise<string> => {
  if (!ai) return "Σφάλμα: Λείπει το API Key του Gemini.";

  try {
    const prompt = `
      Ανάλυσε τις παρακάτω σημειώσεις για έναν ασθενή πλαστικής χειρουργικής.
      Βγάλε μια σύντομη περίληψη (bullet points) με τα κύρια σημεία ανησυχίας και πρότεινε 2-3 επόμενα βήματα για τον γιατρό.
      Γράψε τα στα Ελληνικά.

      Σημειώσεις: "${notes}"
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Δεν ήταν δυνατή η ανάλυση.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Προέκυψε σφάλμα κατά την ανάλυση.";
  }
};
