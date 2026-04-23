require("dotenv").config();
const mongoose = require("mongoose");
const Question = require("./models/Question");

const questions = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    difficulty: "easy",
    topic: "arrays",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["hash-map", "array"],
    type: "coding",
    starterCode: {
      javascript: "function twoSum(nums, target) {\n  // Your code here\n}",
      python: "def two_sum(nums: list, target: int) -> list:\n    # Your code here\n    pass",
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}",
    },
    testCases: [
      { input: "[2,7,11,15], 9", expectedOutput: "[0,1]" },
      { input: "[3,2,4], 6", expectedOutput: "[1,2]" },
    ],
    hints: ["Try using a hash map to store complements", "For each number, check if target - number exists in your map"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
  },
  {
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.",
    difficulty: "easy",
    topic: "stack-queue",
    companies: ["Amazon", "Microsoft", "Google"],
    tags: ["stack", "string"],
    type: "coding",
    starterCode: {
      javascript: "function isValid(s) {\n  // Your code here\n}",
      python: "def is_valid(s: str) -> bool:\n    # Your code here\n    pass",
      java: "class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n    }\n}",
    },
    testCases: [
      { input: '"()"', expectedOutput: "true" },
      { input: '"()[]{}"', expectedOutput: "true" },
      { input: '"(]"', expectedOutput: "false" },
    ],
    hints: ["Use a stack data structure", "Push opening brackets, pop and compare for closing brackets"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
  },
  {
    title: "Maximum Subarray",
    description: "Given an integer array nums, find the subarray with the largest sum, and return its sum. (Kadane's Algorithm)",
    difficulty: "medium",
    topic: "dynamic-programming",
    companies: ["Amazon", "Google"],
    tags: ["dynamic-programming", "array", "divide-and-conquer"],
    type: "coding",
    starterCode: {
      javascript: "function maxSubArray(nums) {\n  // Your code here\n}",
      python: "def max_sub_array(nums: list) -> int:\n    # Your code here\n    pass",
      java: "class Solution {\n    public int maxSubArray(int[] nums) {\n        // Your code here\n    }\n}",
    },
    testCases: [
      { input: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6" },
      { input: "[1]", expectedOutput: "1" },
    ],
    hints: ["Think about Kadane's algorithm", "At each position, decide: extend current subarray or start new one?"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
  },
  {
    title: "Binary Tree Level Order Traversal",
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values (i.e., from left to right, level by level).",
    difficulty: "medium",
    topic: "trees",
    companies: ["Microsoft", "Amazon", "Google"],
    tags: ["tree", "bfs", "queue"],
    type: "coding",
    starterCode: {
      javascript: "function levelOrder(root) {\n  // Your code here\n}",
      python: "def level_order(root) -> list:\n    # Your code here\n    pass",
      java: "class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Your code here\n    }\n}",
    },
    hints: ["Use a queue (BFS)", "Track level boundaries using queue size"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
  },
  {
    title: "LRU Cache",
    description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get and put operations in O(1) time.",
    difficulty: "hard",
    topic: "hashing",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["hash-map", "linked-list", "design"],
    type: "coding",
    starterCode: {
      javascript: "class LRUCache {\n  constructor(capacity) {\n    // Your code here\n  }\n  get(key) {}\n  put(key, value) {}\n}",
      python: "class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass",
      java: "class LRUCache {\n    public LRUCache(int capacity) {}\n    public int get(int key) { return -1; }\n    public void put(int key, int value) {}\n}",
    },
    hints: ["Combine HashMap + Doubly Linked List", "HashMap for O(1) lookup, DLL for O(1) insertion/deletion"],
    timeComplexity: "O(1)",
    spaceComplexity: "O(capacity)",
  },
  // HR Questions
  {
    title: "Tell me about yourself",
    description: "Give a brief professional introduction covering your background, key skills, and what you're looking for.",
    difficulty: "easy",
    topic: "strings",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["hr", "introduction"],
    type: "hr",
  },
  {
    title: "Why should we hire you?",
    description: "Explain what unique value you bring to the role and why you're the best candidate.",
    difficulty: "medium",
    topic: "strings",
    companies: ["Google", "Amazon", "Microsoft"],
    tags: ["hr", "motivation"],
    type: "hr",
  },
  {
    title: "Describe a challenging project you worked on",
    description: "Use the STAR method to describe a difficult project, your role, and the outcome.",
    difficulty: "medium",
    topic: "strings",
    companies: ["Amazon", "Microsoft"],
    tags: ["hr", "behavioral", "star"],
    type: "hr",
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Question.deleteMany({});
  await Question.insertMany(questions);
  console.log(`Seeded ${questions.length} questions`);
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
