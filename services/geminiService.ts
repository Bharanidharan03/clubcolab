
import { GoogleGenAI, Type } from "@google/genai";
import { User, Profile, Event, TeammateRecommendation } from '../types';

export async function getTeammateRecommendations(
    currentUser: User,
    currentUserProfile: Profile,
    event: Event,
    potentialTeammates: { user: User, profile: Profile }[]
): Promise<TeammateRecommendation[]> {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      You are an intelligent team matching assistant for VitClub+, a platform for university students.
      Your task is to recommend the best teammates for a student based on their skills and interests for a specific event.

      Current Student Profile:
      - Name: ${currentUser.name}
      - Skills: ${currentUserProfile.skills.join(', ')}
      - Interests: ${currentUserProfile.interests.join(', ')}
      - Past Projects: ${currentUserProfile.pastProjects.map(p => p.title).join(', ') || 'None'}

      Event Details:
      - Name: ${event.title}
      - Description: ${event.description}

      Potential Teammates (Students looking for a team for this event):
      ${potentialTeammates.map(p => `- Name: ${p.user.name}, Skills: ${p.profile.skills.join(', ')}, Interests: ${p.profile.interests.join(', ')}`).join('\n')}

      Based on the information provided, recommend up to 3 best teammates for ${currentUser.name} for the event "${event.title}".
      For each recommendation, provide a "Compatibility Score" from 1 to 100 and a brief "Reasoning" (max 25 words) explaining why they are a good match, considering skill synergy, shared interests, and relevant project experience.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        recommendations: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    compatibilityScore: { type: Type.NUMBER },
                                    reasoning: { type: Type.STRING }
                                },
                                required: ["name", "compatibilityScore", "reasoning"],
                            }
                        }
                    },
                    required: ["recommendations"],
                }
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);

        // Add userId to recommendations
        return result.recommendations.map((rec: any) => {
            const teammate = potentialTeammates.find(p => p.user.name === rec.name);
            return {
                ...rec,
                userId: teammate ? teammate.user.id : null,
            };
        }).filter((rec: TeammateRecommendation) => rec.userId);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get teammate recommendations.");
    }
}
