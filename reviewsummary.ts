import { GeminiLLM } from './gemini-llm';

// CONCEPT SPEC IN README.md

// A Review with a text, rating, and store ID, belonging to a User
export interface Review {
    user_id: number;
    text: string; 
    rating: number;
    store_id: string;
}

// A User with a userID and a set of Reviews
export interface User {
    user_id: number;
    reviews: Review[];
}

// An AI-generated summary
export interface Summary {
    store_id: string;
    summary: string;
}

/**
 * Concept: AI-Summarized Review
 * Allows users to create reviews and use AI to summarize
 * all reviews for a given store into a concise overview.
 */
export class ReviewSummary {
    private users: User[] = [];
    private summaries: Summary[] = [];


    // HELPER FOR ADDING USERS TO USE IN REVIEWSUMMARY TEST CASES. MAY NOT BE A FUNCTION/FEATURE IN THE ACTUAL PRODUCT. NOT IN SPEC.
    addUser(userId: number): void {
        if (this.users.find(u => u.user_id === userId)) {
            throw new Error("User already exists");
        }
        this.users.push({ user_id: userId, reviews: [] });
        console.log("User added with ID:", userId);
    }

    // createReview: a user creates a Review for a store. Must have review body text and a rating 0-5.
    createReview(userId: number, storeId: string, text: string, rating: number): void {
        let user = this.users.find(u => u.user_id === userId);
        if (!user) {
            throw new Error("User not found");
            return; 
        }
        const review: Review = { user_id: userId, text, rating, store_id: storeId };
        user.reviews.push(review);
        console.log("Review created for user:", userId, "for store:", storeId);
        return;
    }

    getReviewsFromUser(userId: number): Review[] {
        const user = this.users.find(u => u.user_id === userId);
        if (!user) {
            throw new Error("User not found");
        }
        console.log("Returning reviews for user:", userId);
        return user.reviews;
    }

    getReviewsFromStore(storeId: string): Review[] {
        const reviews: Review[] = [];
        for (const user of this.users) {
            for (const review of user.reviews) {
                if (review.store_id === storeId) {
                    reviews.push(review);
                }
            }
        }
        console.log("Returning reviews for store:", storeId);
        return reviews;
    }

    private createSummaryPrompt(reviews: Review[]): string {
        const reviewText = reviews.map((r) => `User ${r.user_id} (Rating ${r.rating}/5): ${r.text}`).join("\n");

        const prompt1 = `You are an assistant that summarizes customer reviews.
            Read the following reviews for one store and generate a concise, neutral summary (four to five sentences).
            Highlight key themes, positive aspects, and any recurring complaints.
            Return only the summary text in plain English.
            
            Reviews: ${reviewText}`;

        const prompt2 = `You are writing a short, balanced summary blurb for a store map tooltip.
            - Only include information explicitly mentioned in the reviews.
            - Do not make assumptions or add details not supported by the text.
            - Summarize main themes and overall sentiment factually and neutrally.
            - Avoid exaggeration, speculation, or invented content.
            - If information is unclear or conflicting, state that reviewers are divided or that no clear consensus exists. 

            Reviews: ${reviewText} Provide a factual summary. Max word count is 40.`;

        return prompt2;
    }

    private extractSummary(response: String): string {
        return response.trim();
    }

    private validateSummary(summary: string, reviews: Review[]): void {
        if (summary.length === 0)
        throw new Error("Validator Error: Empty summary returned.");
        if (summary.length > 1000)
        throw new Error("Validator Error: Summary too long — possible hallucination.");
        if (/store|product|restaurant/i.test(summary) && !summary.includes(" "))
        throw new Error("Validator Error: Incoherent or truncated output.");

        // Check word count
        const wordCount = summary.split(/\s+/).length;
        if (wordCount > 40) {
            throw new Error("Summary too long (${wordCount} words) — exceeds 40 word limit.");
        }

        // Check for extreme or sensational terms that may indicate hallucination
        const reviewText = reviews.map(r => r.text.toLowerCase()).join(" ");
        const suspiciousTerms = [
            // Unrealistic or exaggerated claims
            "poison", "toxic", "non-human meat", "disease", "infection",
            "life[- ]?changing", "divine", "heavenly", "unreal", "mind[- ]?blowing",
            "transcendent", "magical", "miracle", "holy", "legendary",

            // Clickbait / social-media exaggerations
            "viral", "insane", "unbelievable", "literally died", "omg", "wtf", "lol",
            "100/10", "10/10 recommend", "beyond words", "next level",

            // Fabricated events or details
            "award[- ]?winning", "featured on", "tv show", "celebrity", "news report",
            "health violation", "under investigation", "arrest", "lawsuit",

            // Promotional language (bias or hallucinated praise)
            "best ever", "world[- ]?famous", "must[- ]?try", "cannot miss", 
            "hidden gem", "no competition", "top[- ]?rated"
        ];
        for (const term of suspiciousTerms) {
            const regex = new RegExp(`\\b${term}\\b`, "i");
            if (regex.test(summary) && !reviewText.includes(term.toLowerCase())) {
                throw new Error(`⚠️ Possible hallucination or exaggeration detected: "${term}" not in reviews.`);
            }
        }

        // Check for sentiment balance
        if (/!{2,}/.test(summary)) {
            throw new Error("⚠️ Excessive exclamation marks detected.");
        }
        if (/\b(worst|amazing|perfect|incredible|awful|terrible)\b/i.test(summary)) {
            throw new Error("⚠️ Unbalanced or extreme sentiment language detected.");
        }
    }

    async summarizeReviews(storeId: string, llm: GeminiLLM): Promise<string | null> {
        const reviews = this.getReviewsFromStore(storeId);
        if (reviews.length === 0) {
            throw new Error('No reviews found for this store');
        }

        const prompt = this.createSummaryPrompt(reviews);
        const response = await llm.executeLLM(prompt);
        const summary = this.extractSummary(response);
        this.validateSummary(summary, this.users.map(u => u.reviews).flat());

        const existing = this.summaries.find(s => s.store_id === storeId);
        if (existing) {
            existing.summary = summary;
        } else {
            this.summaries.push({ store_id: storeId, summary: summary });
        }

        console.log("Summary created for store:", storeId);
        return summary;
    }
}









































































