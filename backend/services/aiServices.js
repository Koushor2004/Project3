const axios = require('axios');

class AIService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.baseURL = 'https://api.openai.com/v1/chat/completions';
    }

    async getCredentialSuggestions(context) {
        try {
            const prompt = this.buildSuggestionPrompt(context);

            const response = await axios.post(this.baseURL, {
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a digital identity assistant. Suggest relevant identity credentials based on the user's context."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                max_tokens: 150,
                temperature: 0.7
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            const suggestions = response.data.choices[0].message.content;
            return { success: true, suggestions: suggestions };
        } catch (error) {
            console.error('Error getting AI suggestions:', error);

            // Fallback suggestions if AI service fails
            const fallback = this.getFallbackSuggestions(context);
            return { success: true, suggestions: fallback, isFallback: true };
        }
    }

    buildSuggestionPrompt(context) {
        return `Based on the following context, suggest 2-3 relevant identity credentials that would be useful:

Context: ${context.domain || 'general'} - ${context.purpose || 'verification'}
User situation: ${context.description || 'Not specified'}

Please respond with a concise list of suggested credentials.`;
    }

    getFallbackSuggestions(context) {
        const suggestions = {
            'e-commerce': ['Government ID', 'Proof of Address', 'Payment Method Verification'],
            'job-application': ['Resume', 'Educational Certificates', 'Professional Licenses'],
            'student': ['Student ID', 'University Enrollment Proof', 'Academic Transcripts'],
            'kyc': ['Government Issued ID', 'Proof of Address', 'Biometric Verification']
        };

        const domain = context.domain || 'general';
        return suggestions[domain] || ['Government ID', 'Proof of Address', 'Email Verification'];
    }
}

module.exports = new AIService();