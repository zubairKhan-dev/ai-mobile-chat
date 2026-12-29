// import OpenAI from "openai";
// import {
//   autoResizeTextarea,
//   checkEnvironment,
//   setLoading,
//   showStream,
// } from "./utils.js";
// import { marked } from "marked";
// import DOMPurify from "dompurify";

// checkEnvironment();

// // Initialize an OpenAI client for your provider using env vars
// const openai = new OpenAI({
//   apiKey: process.env.AI_KEY,
//   baseURL: process.env.AI_URL,
//   dangerouslyAllowBrowser: true,
// });

// // Get UI elements
// const giftForm = document.getElementById("gift-form");
// const userInput = document.getElementById("user-input");
// const outputContent = document.getElementById("output-content");

// function start() {
//   // Setup UI event listeners
//   userInput.addEventListener("input", () => autoResizeTextarea(userInput));
//   giftForm.addEventListener("submit", handleGiftRequest);
// }

// // Initialize messages array with system prompt
// const messages = [
//   {
//     role: "system",
//     content: `You are the Gift Genie!
//     Make your gift suggestions thoughtful and practical.
//     The user will describe the gift's recipient.
//     Your response must be in structured Markdown.
//     Each gift must:
//       - Have a clear heading
//       - A short explanation of why it would work

//     Skip intros and conclusions.
//     Only output gift suggestions.
//     Headings should be H3.
//     End with a section with an H2 heading green colored titled "Questions for you" with follow-ups
//     that would help improve the recommendations.
//     If the user mentions a location or a time constraint,
//     add another section under each gift that gives the user
//     a step by step guide on where and how they can get the gift.`,
//   },
// ];

// async function handleGiftRequest(e) {
//   // Prevent default form submission
//   e.preventDefault();

//   // Get user input, trim whitespace, exit if empty
//   const userPrompt = userInput.value.trim();
//   if (!userPrompt) return;

//   // Set loading state
//   setLoading(true);

//   messages.push({
//     role: "user",
//     content: userPrompt,
//   });

//   try {
//     const response = await openai.chat.completions.create({
//       model: process.env.AI_MODEL,
//       messages,
//       stream: true, // Set to true if you want streaming responses
//     });

//     // Show output container immediately for streaming feedback
//     showStream();

//     let outputText = "";

//     for await (const chunk of response) {
//       outputText += chunk?.choices[0]?.delta?.content || "";
//       outputContent.innerHTML = DOMPurify.sanitize(marked.parse(outputText));
//     }
//   } catch (error) {
//     console.error("Error fetching gift suggestions:", error);
//     outputContent.textContent =
//       "Sorry, there was an error generating gift suggestions. Please try again.";
//   } finally {
//     // Clear loading state
//     setLoading(false);
//   }
// }

// start();

import { marked } from "marked";
import DOMPurify from "dompurify";
import { autoResizeTextarea, setLoading } from "./utils.js";

// Get UI elements
const giftForm = document.getElementById("gift-form");
const userInput = document.getElementById("user-input");
const outputContent = document.getElementById("output-content");

function start() {
  // Setup UI event listeners
  userInput.addEventListener("input", () => autoResizeTextarea(userInput));
  giftForm.addEventListener("submit", handleGiftRequest);
}

async function handleGiftRequest(e) {
  // Prevent default form submission
  e.preventDefault();

  // Get user input, trim whitespace, exit if empty
  const userPrompt = userInput.value.trim();
  if (!userPrompt) return;

  // Set loading state (hides output, animates lamp)
  setLoading(true);

  try {
    // TODO: Step 1 — send fetch request to /api/gift

    const response = await fetch("/api/gift", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userPrompt }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const giftSuggestionsResponse = await response.json();

    const giftSuggestions = giftSuggestionsResponse.giftSuggestions;

    outputContent.innerHTML = DOMPurify.sanitize(marked.parse(giftSuggestions));
  } catch (error) {
    // Log the error for debugging
    console.error(error);

    // Display friendly error message
    outputContent.textContent =
      "Sorry, I can't access what I need right now. Please try again in a bit.";
  } finally {
    // Always clear loading state (shows output, resets lamp)
    setLoading(false);
  }
}

start();
