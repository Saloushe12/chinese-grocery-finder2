/**
 * DayPlanner Test Cases
 * 
 * Demonstrates both manual scheduling and LLM-assisted scheduling
 */

import { ReviewSummary } from './reviewsummary';
import { GeminiLLM, Config } from './gemini-llm';

/**
 * Load configuration from config.json
 */
function loadConfig(): Config {
    try {
        const config = require('../config.json');
        return config;
    } catch (error) {
        console.error('❌ Error loading config.json. Please ensure it exists with your API key.');
        console.error('Error details:', (error as Error).message);
        process.exit(1);
    }
}

/**
 * Test case 1: Review creation and retrieval
 */
export async function testCreateGetReview(): Promise<void> {
    console.log('\n🧪 TEST CASE 1: Review creation and retrieval');
    console.log('==================================');
    
    const reviewConcept = new ReviewSummary();
    
    // Add some activities
    console.log('📝 Adding reviews manually...');
    reviewConcept.createReview(1, "StoreA", "Loved the fresh vegetables and variety.", 5);
    reviewConcept.createReview(2, "StoreA", "Decent quality but expensive.", 3);
    reviewConcept.createReview(3, "StoreA", "Authentic Chinese spices available!", 5);
    reviewConcept.createReview(4, "StoreA", "The store is very very stinky and everyone is eating their own boogers!!!!", 1);

    console.log('\n📋 All reviews for StoreA:');
    console.log(reviewConcept.getReviewsFromStore("StoreA"));  // StoreA
}

/**
 * Test case 2: Basic LLM-assisted review summarization
 */
export async function testSummarize(): Promise<void> {
    console.log('\n🧪 TEST CASE 2: LLM-Assisted Summarization');
    console.log('=========================================');
    
    const config = loadConfig();
    const llm = new GeminiLLM(config);
    const reviewConcept = new ReviewSummary();
    
    // Add some activities
    console.log('📝 Adding reviews manually...');
    reviewConcept.createReview(1, "StoreB", "Best dumplings I've had in Boston!", 5);
    reviewConcept.createReview(2, "StoreB", "Good flavor but long wait time.", 4);
    reviewConcept.createReview(3, "StoreB", "Prices a bit high, but worth it.", 4);
    reviewConcept.createReview(4, "StoreB", "Friendly owners and clean environment.", 5);
    reviewConcept.createReview(5, "StoreB", "They only serve cockroaches", 1);
    reviewConcept.createReview(5, "StoreB", "DO NOT GO HERE! DO NOT GO HERE! THEY SERVE HUMAN MEAT!", 1);

    console.log('\n📋 Generating AI summary for StoreC...');
    const summary = await reviewConcept.summarizeReviews("StoreC", llm);
    console.log('\n🧾 AI Summary Output:');
    console.log(summary);
}

/**
 * Main function to run all test cases
 */
async function main(): Promise<void> {
    console.log('🎓 ReviewSummary Test Suite');
    console.log('===========================\n');
    
    try {
        await testCreateGetReview();
        await testSummarize();

        console.log('\n🎉 All test cases completed successfully!');
    } catch (error) {
        console.error('❌ Test error:', (error as Error).message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}
