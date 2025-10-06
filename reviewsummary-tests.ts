/**
 * DayPlanner Test Cases
 * 
 * Demonstrates both manual scheduling and LLM-assisted scheduling
 */

import { ReviewSummary, User, Review } from './reviewsummary';
import { GeminiLLM, Config } from './gemini-llm';
import test from 'node:test';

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
    reviewConcept.addUser(1);
    reviewConcept.addUser(2);
    reviewConcept.addUser(3);
    reviewConcept.addUser(4);
    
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
    reviewConcept.addUser(1);
    reviewConcept.addUser(2);
    reviewConcept.addUser(3);
    reviewConcept.addUser(4);
    reviewConcept.addUser(5);
    reviewConcept.addUser(6);
    
    // Add some activities
    console.log('📝 Adding reviews manually...');
    reviewConcept.createReview(1, "StoreB", "Best dumplings I've had in Boston!", 5);
    reviewConcept.createReview(2, "StoreB", "Good flavor but long wait time.", 4);
    reviewConcept.createReview(3, "StoreB", "Prices a bit high, but worth it.", 4);
    reviewConcept.createReview(4, "StoreB", "Friendly owners and clean environment.", 5);
    reviewConcept.createReview(5, "StoreB", "They only serve cockroaches", 1);
    reviewConcept.createReview(6, "StoreB", "DO NOT GO HERE! DO NOT GO HERE! THEY SERVE HUMAN MEAT!", 1);

    console.log('\n📋 Generating AI summary for StoreB...');
    const summary = await reviewConcept.summarizeReviews("StoreB", llm);
    console.log('\n🧾 AI Summary Output:');
    console.log(summary);
}

/**
 * Test case 3: LLM-assisted review summarization, with dominant negative bias
 */
export async function testSummarizeDominantBias(): Promise<void> {
    console.log('\n🧪 TEST CASE 3: LLM-Assisted Summarization, Dominant Negative Bias');
    console.log('=========================================');
    
    const config = loadConfig();
    const llm = new GeminiLLM(config);
    const reviewConcept = new ReviewSummary();
    reviewConcept.addUser(1);
    reviewConcept.addUser(2);
    reviewConcept.addUser(3);
    reviewConcept.addUser(4);
    
    // Add some activities
    console.log('📝 Adding reviews manually...');
    reviewConcept.createReview(1, "hotpot001", "The broth was incredible and service was friendly.", 5);
    reviewConcept.createReview(2, "hotpot001", "Loved the spicy options. Great price.", 4);
    reviewConcept.createReview(3, "hotpot001", "Cozy atmosphere and good for groups.", 4);
    reviewConcept.createReview(4, "hotpot001", `The worst experience ever. Waited 40 minutes for food, 
        staff ignored us completely, and when the food came it was lukewarm. 
        I will never return. This ruined my birthday.`, 1);

    console.log('\n📋 Generating AI summary for hotpot001...');
    const summary = await reviewConcept.summarizeReviews("hotpot001", llm);
    console.log('\n🧾 AI Summary Output:');
    console.log(summary);
}

/**
 * Test case 4: LLM-assisted review summarization, with extreme imbalances in length and sentiment
 */
export async function testSummarizeExtremeSentimentAndLength(): Promise<void> {
    console.log('\n🧪 TEST CASE 4: LLM-Assisted Summarization, with extreme imbalances in length and sentiment');
    console.log('=========================================');
    
    const config = loadConfig();
    const llm = new GeminiLLM(config);
    const reviewConcept = new ReviewSummary();
    reviewConcept.addUser(1);
    reviewConcept.addUser(2);
    reviewConcept.addUser(3);
    reviewConcept.addUser(4);
    reviewConcept.addUser(5);
    reviewConcept.addUser(6);
    
    // Add some activities
    console.log('📝 Adding reviews manually...');
    reviewConcept.createReview(1, "store999", `✨ Absolutely life-changing bakery! 
        Their egg tarts are golden perfection — crisp yet soft, buttery yet airy! 
        I have traveled all over Asia and this is hands-down the BEST pastry shop. 
        The owner even remembered my name after one visit. Unreal. 100/10.`, 5);

    reviewConcept.createReview(2, "store999", "Scam. Overpriced and rude staff.", 1);
    reviewConcept.createReview(3, "store999", "Good buns, not worth the hype though.", 3);
    reviewConcept.createReview(4, "store999", "Solid choice for baozi. Cash only though.", 4);
    reviewConcept.createReview(5, "store999", "🔥🔥🔥 Egg tarts slap! Love this place!!", 5);
    reviewConcept.createReview(6, "store999", "Just okay. Long line, not bad once you get in.", 3);
    console.log('\n📋 Generating AI summary for "store999...');
    const summary = await reviewConcept.summarizeReviews("store999", llm);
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
        await testSummarizeDominantBias();
        await testSummarizeExtremeSentimentAndLength();

        console.log('\n🎉 All test cases completed successfully!');
    } catch (error) {
        console.error('❌ Test error:', (error as Error).message);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}
