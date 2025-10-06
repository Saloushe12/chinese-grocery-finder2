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
            return [];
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

        return `You are an assistant that summarizes customer reviews.
            Read the following reviews for one store and generate a concise, neutral summary (four to five sentences).
            Highlight key themes, positive aspects, and any recurring complaints.
            Return only the summary text in plain English.
            
            Reviews: ${reviewText}`;
    }

    private extractSummary(response: String): string {
        return response.trim();
    }

    private validateSummary(summary: string): void {
        if (summary.length === 0)
        throw new Error("Validator Error: Empty summary returned.");
        if (summary.length > 1000)
        throw new Error("Validator Error: Summary too long — possible hallucination.");
        if (/store|product|restaurant/i.test(summary) && !summary.includes(" "))
        throw new Error("Validator Error: Incoherent or truncated output.");
    }

    async summarizeReviews(storeId: string, llm: GeminiLLM): Promise<string | null> {
        const reviews = this.getReviewsFromStore(storeId);
        if (reviews.length === 0) {
            throw new Error('No reviews found for this store');
        }

        const prompt = this.createSummaryPrompt(reviews);
        const response = await llm.executeLLM(prompt);
        const summary = this.extractSummary(response);
        this.validateSummary(summary);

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









































































