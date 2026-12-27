/* 60 practice problems. Each problem has JS + Java test data.
   All answers use the same function name in both languages.
   Test shape: { args: [...], expected: value } where args maps to JS function arguments,
   and Java receives one variable per arg via a generated main(). */

const PROBLEMS = [
  // Level 1
  {
    id: 1, level: 1, title: "Reverse a string",
    desc: "Return the given string reversed.",
    fn: "reverseString", sig: "reverseString(str)",
    js: "function reverseString(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static String reverseString(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["hello"], expected: "olleh" },
      { args: ["JavaScript"], expected: "tpircSavaJ" },
      { args: [""], expected: "" },
    ]
  },
  {
    id: 2, level: 1, title: "Check whether a string is a palindrome",
    desc: "Return true if the string reads the same forwards and backwards.",
    fn: "isPalindrome", sig: "isPalindrome(str)",
    js: "function isPalindrome(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean isPalindrome(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["racecar"], expected: true },
      { args: ["hello"], expected: false },
      { args: ["a"], expected: true },
    ]
  },
  {
    id: 3, level: 1, title: "Find the largest number in an array",
    desc: "Return the largest number in the array.",
    fn: "largest", sig: "largest(arr)",
    js: "function largest(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int largest(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 9, 3, 7]], expected: 9 },
      { args: [[-5, -2, -10]], expected: -2 },
      { args: [[42]], expected: 42 },
    ]
  },
  {
    id: 4, level: 1, title: "Find the smallest number in an array",
    desc: "Return the smallest number in the array.",
    fn: "smallest", sig: "smallest(arr)",
    js: "function smallest(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int smallest(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[5, 2, 8, 1]], expected: 1 },
      { args: [[-3, -7, -1]], expected: -7 },
      { args: [[10]], expected: 10 },
    ]
  },
  {
    id: 5, level: 1, title: "Find the second-largest number in an array",
    desc: "Return the second-largest distinct number. Return null if none exists.",
    fn: "secondLargest", sig: "secondLargest(arr)",
    js: "function secondLargest(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static Integer secondLargest(int[] arr) {\n    // your code here; return null if none\n  }\n}",
    tests: [
      { args: [[3, 1, 7, 5]], expected: 5 },
      { args: [[10, 10, 9]], expected: 9 },
      { args: [[4]], expected: null },
    ]
  },
  {
    id: 6, level: 1, title: "Find the sum of all elements in an array",
    desc: "Return the sum of all numbers in the array.",
    fn: "sumArray", sig: "sumArray(arr)",
    js: "function sumArray(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int sumArray(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 3, 4]], expected: 10 },
      { args: [[-1, 1, 5]], expected: 5 },
      { args: [[]], expected: 0 },
    ]
  },
  {
    id: 7, level: 1, title: "Count vowels in a string",
    desc: "Count a, e, i, o and u (case-insensitive).",
    fn: "countVowels", sig: "countVowels(str)",
    js: "function countVowels(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static int countVowels(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["hello world"], expected: 3 },
      { args: ["AEIOU"], expected: 5 },
      { args: ["rhythm"], expected: 0 },
    ]
  },
  {
    id: 8, level: 1, title: "Count the number of characters in a string",
    desc: "Return the number of characters in the string.",
    fn: "charCount", sig: "charCount(str)",
    js: "function charCount(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static int charCount(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["hello"], expected: 5 },
      { args: [""], expected: 0 },
      { args: ["a b c"], expected: 5 },
    ]
  },
  {
    id: 9, level: 1, title: "Remove duplicate elements from an array",
    desc: "Return a new array with duplicates removed, keeping first occurrence order.",
    fn: "removeDuplicates", sig: "removeDuplicates(arr)",
    js: "function removeDuplicates(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] removeDuplicates(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 2, 3]], expected: [1, 2, 3] },
      { args: [[5, 5, 5]], expected: [5] },
      { args: [[3, 1, 3, 2, 1]], expected: [3, 1, 2] },
    ]
  },
  {
    id: 10, level: 1, title: "Find duplicate elements in an array",
    desc: "Return an array of values that appear more than once, each once, in first duplicate order.",
    fn: "findDuplicates", sig: "findDuplicates(arr)",
    js: "function findDuplicates(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] findDuplicates(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 2, 3, 1]], expected: [2, 1] },
      { args: [[1, 2, 3]], expected: [] },
      { args: [[4, 4, 4]], expected: [4] },
    ]
  },
  {
    id: 11, level: 1, title: "Find even and odd numbers from an array",
    desc: "Return { even: [...], odd: [...] } preserving order.",
    fn: "evenOdd", sig: "evenOdd(arr)",
    js: "function evenOdd(arr) {\n  // return { even: [], odd: [] }\n}",
    java: "public class Main {\n  public static String evenOdd(int[] arr) {\n    // return \"even=[..]; odd=[..]\"\n  }\n}",
    tests: [
      { args: [[1, 2, 3, 4]], expected: { even: [2, 4], odd: [1, 3] } },
      { args: [[7, 9]], expected: { even: [], odd: [7, 9] } },
    ]
  },
  {
    id: 12, level: 1, title: "Check whether a number is prime",
    desc: "Return true if the number is prime.",
    fn: "isPrime", sig: "isPrime(n)",
    js: "function isPrime(n) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean isPrime(int n) {\n    // your code here\n  }\n}",
    tests: [
      { args: [7], expected: true },
      { args: [1], expected: false },
      { args: [2], expected: true },
      { args: [12], expected: false },
    ]
  },
  {
    id: 13, level: 1, title: "Print the Fibonacci series",
    desc: "Return an array with the first n Fibonacci numbers (starting 0, 1).",
    fn: "fibonacci", sig: "fibonacci(n)",
    js: "function fibonacci(n) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] fibonacci(int n) {\n    // your code here\n  }\n}",
    tests: [
      { args: [5], expected: [0, 1, 1, 2, 3] },
      { args: [1], expected: [0] },
      { args: [7], expected: [0, 1, 1, 2, 3, 5, 8] },
    ]
  },
  {
    id: 14, level: 1, title: "Calculate the factorial of a number",
    desc: "Return n! (0! is 1).",
    fn: "factorial", sig: "factorial(n)",
    js: "function factorial(n) {\n  // your code here\n}",
    java: "public class Main {\n  public static long factorial(int n) {\n    // your code here\n  }\n}",
    tests: [
      { args: [5], expected: 120 },
      { args: [0], expected: 1 },
      { args: [7], expected: 5040 },
    ]
  },
  {
    id: 15, level: 1, title: "Find the sum of digits of a number",
    desc: "Return the sum of the digits of a non-negative integer.",
    fn: "digitSum", sig: "digitSum(n)",
    js: "function digitSum(n) {\n  // your code here\n}",
    java: "public class Main {\n  public static int digitSum(int n) {\n    // your code here\n  }\n}",
    tests: [
      { args: [1234], expected: 10 },
      { args: [0], expected: 0 },
      { args: [999], expected: 27 },
    ]
  },
  // Level 2
  {
    id: 16, level: 2, title: "Find the missing number in an array",
    desc: "Array contains n distinct numbers from 0..n with one missing. Return the missing number.",
    fn: "missingNumber", sig: "missingNumber(arr)",
    js: "function missingNumber(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int missingNumber(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[0, 1, 3, 4]], expected: 2 },
      { args: [[1]], expected: 0 },
      { args: [[0, 2]], expected: 1 },
    ]
  },
  {
    id: 17, level: 2, title: "Move all zeros to the end of an array",
    desc: "Return a new array with zeros moved to the end, other order preserved.",
    fn: "moveZeros", sig: "moveZeros(arr)",
    js: "function moveZeros(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] moveZeros(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[0, 1, 0, 3, 2]], expected: [1, 3, 2, 0, 0] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
      { args: [[0, 0]], expected: [0, 0] },
    ]
  },
  {
    id: 18, level: 2, title: "Sort an array without using sort()",
    desc: "Return a sorted ascending copy without calling any built-in sort.",
    fn: "sortManual", sig: "sortManual(arr)",
    js: "function sortManual(arr) {\n  // do not call arr.sort()\n}",
    java: "public class Main {\n  public static int[] sortManual(int[] arr) {\n    // do not call Arrays.sort\n  }\n}",
    tests: [
      { args: [[5, 1, 4, 2]], expected: [1, 2, 4, 5] },
      { args: [[3, 3, 1]], expected: [1, 3, 3] },
      { args: [[]], expected: [] },
    ]
  },
  {
    id: 19, level: 2, title: "Find the intersection of two arrays",
    desc: "Return unique values present in both arrays.",
    fn: "intersection", sig: "intersection(a, b)",
    js: "function intersection(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] intersection(int[] a, int[] b) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 2, 3], [2, 3, 4]], expected: [2, 3] },
      { args: [[1, 2], [3, 4]], expected: [] },
    ]
  },
  {
    id: 20, level: 2, title: "Find the union of two arrays",
    desc: "Return unique values present in either array.",
    fn: "union", sig: "union(a, b)",
    js: "function union(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] union(int[] a, int[] b) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 3], [3, 4, 5]], expected: [1, 2, 3, 4, 5] },
      { args: [[2, 2], [2, 3]], expected: [2, 3] },
    ]
  },
  {
    id: 21, level: 2, title: "Find the frequency of each element in an array",
    desc: "Return an object/map of value -> count.",
    fn: "frequency", sig: "frequency(arr)",
    js: "function frequency(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static String frequency(int[] arr) {\n    // return JSON like {\"1\":2,\"2\":1}\n  }\n}",
    tests: [
      { args: [[1, 2, 2, 3, 3, 3]], expected: { 1: 1, 2: 2, 3: 3 } },
      { args: [[5]], expected: { 5: 1 } },
    ]
  },
  {
    id: 22, level: 2, title: "Find the first non-repeating character in a string",
    desc: "Return the first character that appears once, or '' if none.",
    fn: "firstNonRepeat", sig: "firstNonRepeat(str)",
    js: "function firstNonRepeat(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static String firstNonRepeat(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["swiss"], expected: "w" },
      { args: ["aabb"], expected: "" },
      { args: ["abcde"], expected: "a" },
    ]
  },
  {
    id: 23, level: 2, title: "Find the first repeating character in a string",
    desc: "Return the first character that appears more than once, or '' if none.",
    fn: "firstRepeat", sig: "firstRepeat(str)",
    js: "function firstRepeat(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static String firstRepeat(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["swiss"], expected: "s" },
      { args: ["abcde"], expected: "" },
      { args: ["abca"], expected: "a" },
    ]
  },
  {
    id: 24, level: 2, title: "Check whether two strings are anagrams",
    desc: "Return true if the strings contain the same letters in a different order.",
    fn: "isAnagram", sig: "isAnagram(a, b)",
    js: "function isAnagram(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean isAnagram(String a, String b) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["listen", "silent"], expected: true },
      { args: ["hello", "world"], expected: false },
      { args: ["abc", "abcd"], expected: false },
    ]
  },
  {
    id: 25, level: 2, title: "Find the longest word in a sentence",
    desc: "Return the longest word. Ties go to the first one.",
    fn: "longestWord", sig: "longestWord(sentence)",
    js: "function longestWord(sentence) {\n  // your code here\n}",
    java: "public class Main {\n  public static String longestWord(String sentence) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["I love coding challenges"], expected: "challenges" },
      { args: ["short longer longest"], expected: "longest" },
    ]
  },
  {
    id: 26, level: 2, title: "Capitalize the first letter of every word",
    desc: "Return the string with each word's first letter uppercase and the rest lowercase.",
    fn: "capitalizeWords", sig: "capitalizeWords(str)",
    js: "function capitalizeWords(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static String capitalizeWords(String str) {\n    // your code here\n  }\n}",
    tests: [
      { args: ["hello world"], expected: "Hello World" },
      { args: ["jAvA is FUN"], expected: "Java Is Fun" },
      { args: [""], expected: "" },
    ]
  },
  {
    id: 27, level: 2, title: "Find the maximum difference between two array elements",
    desc: "Return max(arr[j] - arr[i]) for j > i.",
    fn: "maxDifference", sig: "maxDifference(arr)",
    js: "function maxDifference(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int maxDifference(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[7, 1, 5, 9]], expected: 8 },
      { args: [[9, 7, 4]], expected: -2 },
      { args: [[3, 3]], expected: 0 },
    ]
  },
  {
    id: 28, level: 2, title: "Rotate an array by one position",
    desc: "Return the array rotated right by one position.",
    fn: "rotateOne", sig: "rotateOne(arr)",
    js: "function rotateOne(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] rotateOne(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 3, 4]], expected: [4, 1, 2, 3] },
      { args: [[7]], expected: [7] },
      { args: [[]], expected: [] },
    ]
  },
  {
    id: 29, level: 2, title: "Merge two sorted arrays",
    desc: "Return one sorted array merging both sorted inputs.",
    fn: "mergeSorted", sig: "mergeSorted(a, b)",
    js: "function mergeSorted(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] mergeSorted(int[] a, int[] b) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1, 2]], expected: [1, 2] },
    ]
  },
  {
    id: 30, level: 2, title: "Find pairs whose sum equals a target value",
    desc: "Return all index pairs [i, j] with i < j where arr[i] + arr[j] = target.",
    fn: "pairSum", sig: "pairSum(arr, target)",
    js: "function pairSum(arr, target) {\n  // your code here\n}",
    java: "public class Main {\n  public static String pairSum(int[] arr, int target) {\n    // return JSON like [[0,3],[1,2]]\n  }\n}",
    tests: [
      { args: [[1, 5, 3, 2], 5], expected: [[0, 3], [1, 2]] },
      { args: [[1, 2, 3], 10], expected: [] },
    ]
  },
  // Level 3
  {
    id: 31, level: 3, title: "Remove duplicates using filter()",
    desc: "Return unique values using filter().",
    fn: "uniqueFilter", sig: "uniqueFilter(arr)",
    js: "function uniqueFilter(arr) {\n  // use filter()\n}",
    java: "public class Main {\n  public static int[] uniqueFilter(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 2, 3]], expected: [1, 2, 3] },
      { args: [[4, 4]], expected: [4] },
    ]
  },
  {
    id: 32, level: 3, title: "Find the maximum number using reduce()",
    desc: "Return the largest number using reduce().",
    fn: "maxReduce", sig: "maxReduce(arr)",
    js: "function maxReduce(arr) {\n  // use reduce()\n}",
    java: "public class Main {\n  public static int maxReduce(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 8, 3]], expected: 8 },
      { args: [[-4, -2]], expected: -2 },
    ]
  },
  {
    id: 33, level: 3, title: "Calculate the sum using reduce()",
    desc: "Return the sum using reduce().",
    fn: "sumReduce", sig: "sumReduce(arr)",
    js: "function sumReduce(arr) {\n  // use reduce()\n}",
    java: "public class Main {\n  public static int sumReduce(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[1, 2, 3, 4]], expected: 10 },
      { args: [[]], expected: 0 },
    ]
  },
  {
    id: 34, level: 3, title: "Convert an array of strings to uppercase using map()",
    desc: "Return a new array with every string uppercase.",
    fn: "upperMap", sig: "upperMap(arr)",
    js: "function upperMap(arr) {\n  // use map()\n}",
    java: "public class Main {\n  public static String[] upperMap(String[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [["hello", "world"]], expected: ["HELLO", "WORLD"] },
      { args: [["a", "Bc"]], expected: ["A", "BC"] },
    ]
  },
  {
    id: 35, level: 3, title: "Filter numbers greater than 10",
    desc: "Return only numbers greater than 10.",
    fn: "greaterThanTen", sig: "greaterThanTen(arr)",
    js: "function greaterThanTen(arr) {\n  // use filter()\n}",
    java: "public class Main {\n  public static int[] greaterThanTen(int[] arr) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[5, 11, 20, 10]], expected: [11, 20] },
      { args: [[1, 2]], expected: [] },
    ]
  },
  {
    id: 36, level: 3, title: "Find the total price of products using reduce()",
    desc: "Products are objects {name, price, qty}. Return total price (price * qty summed).",
    fn: "totalPrice", sig: "totalPrice(products)",
    js: "function totalPrice(products) {\n  // use reduce()\n}",
    java: "public class Main {\n  public static int totalPrice(int[][] products) {\n    // each row: {price, qty}\n  }\n}",
    tests: [
      { args: [[{ name: "pen", price: 2, qty: 3 }, { name: "book", price: 10, qty: 1 }]], expected: 16 },
      { args: [[]], expected: 0 },
    ]
  },
  {
    id: 37, level: 3, title: "Sort an array of objects by age",
    desc: "Return objects sorted by age ascending.",
    fn: "sortByAge", sig: "sortByAge(people)",
    js: "function sortByAge(people) {\n  // your code here\n}",
    java: "public class Main {\n  public static String sortByAge(int[][] people) {\n    // each row {age, id}; return sorted rows as JSON\n  }\n}",
    tests: [
      { args: [[{ name: "A", age: 30 }, { name: "B", age: 20 }]], expected: [{ name: "B", age: 20 }, { name: "A", age: 30 }] },
      { args: [[{ name: "C", age: 25 }, { name: "D", age: 19 }, { name: "E", age: 30 }]], expected: [{ name: "D", age: 19 }, { name: "C", age: 25 }, { name: "E", age: 30 }] },
    ]
  },
  {
    id: 38, level: 3, title: "Group objects based on a property",
    desc: "Return an object grouping items by their role.",
    fn: "groupByRole", sig: "groupByRole(items)",
    js: "function groupByRole(items) {\n  // return { admin: [...], user: [...] }\n}",
    java: "public class Main {\n  public static String groupByRole(String[][] items) {\n    // each row {name, role}; return JSON\n  }\n}",
    tests: [
      { args: [[{ name: "A", role: "admin" }, { name: "B", role: "user" }, { name: "C", role: "admin" }]], expected: { admin: [{ name: "A", role: "admin" }, { name: "C", role: "admin" }], user: [{ name: "B", role: "user" }] } },
      { args: [[]], expected: {} },
    ]
  },
  {
    id: 39, level: 3, title: "Flatten a nested array",
    desc: "Return a flat array with all values from nested arrays.",
    fn: "flatten", sig: "flatten(arr)",
    js: "function flatten(arr) {\n  // your code here\n}",
    java: "public class Main {\n  public static int[] flatten(String nested) {\n    // nested contains brackets, e.g. [[1,[2,3]]] — strip them and return the numbers\n  }\n}",
    tests: [
      { args: [[1, [2, 3], [4, [5]]]], expected: [1, 2, 3, 4, 5] },
      { args: [[1, 2, 3]], expected: [1, 2, 3] },
    ]
  },
  {
    id: 40, level: 3, title: "Convert an array into an object using reduce()",
    desc: "Given [key, value] pairs, return { key: value }.",
    fn: "pairsToObject", sig: "pairsToObject(pairs)",
    js: "function pairsToObject(pairs) {\n  // use reduce()\n}",
    java: "public class Main {\n  public static String pairsToObject(String[][] pairs) {\n    // return JSON object\n  }\n}",
    tests: [
      { args: [[["a", 1], ["b", 2]]], expected: { a: 1, b: 2 } },
      { args: [[]], expected: {} },
    ]
  },
  // Level 4
  {
    id: 41, level: 4, title: "Count the frequency of characters using an object",
    desc: "Return an object of character counts.",
    fn: "charFrequency", sig: "charFrequency(str)",
    js: "function charFrequency(str) {\n  // your code here\n}",
    java: "public class Main {\n  public static String charFrequency(String str) {\n    // return JSON object\n  }\n}",
    tests: [
      { args: ["aba"], expected: { a: 2, b: 1 } },
      { args: ["xyz"], expected: { x: 1, y: 1, z: 1 } },
    ]
  },
  {
    id: 42, level: 4, title: "Find a property value inside a nested object",
    desc: "Return obj.a.b.c if present, otherwise undefined/null.",
    fn: "nestedValue", sig: "nestedValue(obj)",
    js: "function nestedValue(obj) {\n  // your code here\n}",
    java: "public class Main {\n  public static String nestedValue(String json) {\n    // parse simple JSON string and return value as text\n  }\n}",
    tests: [
      { args: [{ a: { b: { c: 42 } } }], expected: 42 },
      { args: [{ a: {} }], expected: null },
    ]
  },
  {
    id: 43, level: 4, title: "Merge two objects",
    desc: "Return a new object with all properties; b wins on conflicts.",
    fn: "mergeObjects", sig: "mergeObjects(a, b)",
    js: "function mergeObjects(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static String mergeObjects(String a, String b) {\n    // inputs are JSON strings; return JSON string\n  }\n}",
    tests: [
      { args: [{ x: 1, y: 2 }, { y: 9, z: 3 }], expected: { x: 1, y: 9, z: 3 } },
      { args: [{ a: 1 }, { b: 2 }], expected: { a: 1, b: 2 } },
    ]
  },
  {
    id: 44, level: 4, title: "Check whether two objects have the same properties and values",
    desc: "Return true if they have exactly the same keys and values.",
    fn: "sameObject", sig: "sameObject(a, b)",
    js: "function sameObject(a, b) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean sameObject(String a, String b) {\n    // inputs are JSON strings\n  }\n}",
    tests: [
      { args: [{ a: 1, b: 2 }, { b: 2, a: 1 }], expected: true },
      { args: [{ a: 1 }, { a: 1, b: 2 }], expected: false },
    ]
  },
  {
    id: 45, level: 4, title: "Remove a property from an object",
    desc: "Return a copy of the object without the given key.",
    fn: "removeProp", sig: "removeProp(obj, key)",
    js: "function removeProp(obj, key) {\n  // your code here\n}",
    java: "public class Main {\n  public static String removeProp(String json, String key) {\n    // return JSON string\n  }\n}",
    tests: [
      { args: [{ a: 1, b: 2 }, "a"], expected: { b: 2 } },
      { args: [{ x: 9 }, "y"], expected: { x: 9 } },
    ]
  },
  {
    id: 46, level: 4, title: "Convert an object into an array",
    desc: "Return [key, value] pairs for each property.",
    fn: "objectToArray", sig: "objectToArray(obj)",
    js: "function objectToArray(obj) {\n  // your code here\n}",
    java: "public class Main {\n  public static String objectToArray(String json) {\n    // return JSON array of pairs\n  }\n}",
    tests: [
      { args: [{ a: 1, b: 2 }], expected: [["a", 1], ["b", 2]] },
      { args: [{ name: "Ada" }], expected: [["name", "Ada"]] },
    ]
  },
  {
    id: 47, level: 4, title: "Find employees whose salary is greater than 30,000",
    desc: "Return employees with salary > 30000.",
    fn: "highSalary", sig: "highSalary(employees)",
    js: "function highSalary(employees) {\n  // your code here\n}",
    java: "public class Main {\n  public static String highSalary(String[][] employees) {\n    // each row {name, salary}; return JSON\n  }\n}",
    tests: [
      { args: [[{ name: "A", salary: 25000 }, { name: "B", salary: 45000 }]], expected: [{ name: "B", salary: 45000 }] },
      { args: [[{ name: "C", salary: 30000 }]], expected: [] },
    ]
  },
  {
    id: 48, level: 4, title: "Sort employee objects by salary",
    desc: "Return employees sorted by salary ascending.",
    fn: "sortBySalary", sig: "sortBySalary(employees)",
    js: "function sortBySalary(employees) {\n  // your code here\n}",
    java: "public class Main {\n  public static String sortBySalary(String[][] employees) {\n    // each row {name, salary}; return JSON\n  }\n}",
    tests: [
      { args: [[{ name: "A", salary: 40000 }, { name: "B", salary: 20000 }]], expected: [{ name: "B", salary: 20000 }, { name: "A", salary: 40000 }] },
      { args: [[{ name: "C", salary: 35000 }, { name: "D", salary: 10000 }]], expected: [{ name: "D", salary: 10000 }, { name: "C", salary: 35000 }] },
    ]
  },
  {
    id: 49, level: 4, title: "Group employees by department",
    desc: "Return an object mapping department to arrays of employees.",
    fn: "groupByDept", sig: "groupByDept(employees)",
    js: "function groupByDept(employees) {\n  // your code here\n}",
    java: "public class Main {\n  public static String groupByDept(String[][] employees) {\n    // each row {name, dept}; return JSON\n  }\n}",
    tests: [
      { args: [[{ name: "A", dept: "IT" }, { name: "B", dept: "HR" }, { name: "C", dept: "IT" }]], expected: { IT: [{ name: "A", dept: "IT" }, { name: "C", dept: "IT" }], HR: [{ name: "B", dept: "HR" }] } },
      { args: [[]], expected: {} },
    ]
  },
  {
    id: 50, level: 4, title: "Create a deep copy of an object",
    desc: "Return a deep copy that shares no nested references.",
    fn: "deepCopy", sig: "deepCopy(obj)",
    js: "function deepCopy(obj) {\n  // your code here\n}",
    java: "public class Main {\n  public static String deepCopy(String json) {\n    // return the same JSON value as text\n  }\n}",
    tests: [
      { args: [{ a: { b: 1 } }], expected: { a: { b: 1 } } },
      { args: [{ x: [1, { y: 2 }] }], expected: { x: [1, { y: 2 }] } },
    ]
  },
  // Level 5 (React logic — solved as plain functions that return the logic result)
  {
    id: 51, level: 5, title: "Create a counter using useState",
    desc: "Given a count and an action ('inc'/'dec'/'reset'), return the new count.",
    fn: "counter", sig: "counter(count, action)",
    js: "function counter(count, action) {\n  // inc, dec or reset\n}",
    java: "public class Main {\n  public static int counter(int count, String action) {\n    // inc, dec or reset\n  }\n}",
    tests: [
      { args: [0, "inc"], expected: 1 },
      { args: [5, "dec"], expected: 4 },
      { args: [9, "reset"], expected: 0 },
    ]
  },
  {
    id: 52, level: 5, title: "Create a show/hide password functionality",
    desc: "Given current visibility and a toggle action, return the new visibility boolean.",
    fn: "togglePassword", sig: "togglePassword(visible, action)",
    js: "function togglePassword(visible, action) {\n  // 'toggle' flips, 'show' true, 'hide' false\n}",
    java: "public class Main {\n  public static boolean togglePassword(boolean visible, String action) {\n    // toggle, show or hide\n  }\n}",
    tests: [
      { args: [false, "toggle"], expected: true },
      { args: [true, "hide"], expected: false },
      { args: [false, "show"], expected: true },
    ]
  },
  {
    id: 53, level: 5, title: "Create a toggle button",
    desc: "Return the opposite boolean state.",
    fn: "toggle", sig: "toggle(state)",
    js: "function toggle(state) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean toggle(boolean state) {\n    // your code here\n  }\n}",
    tests: [
      { args: [true], expected: false },
      { args: [false], expected: true },
    ]
  },
  {
    id: 54, level: 5, title: "Display a list using map()",
    desc: "Return an array of items with each string prefixed by its index.",
    fn: "displayList", sig: "displayList(items)",
    js: "function displayList(items) {\n  // e.g. ['0: a', '1: b']\n}",
    java: "public class Main {\n  public static String[] displayList(String[] items) {\n    // e.g. \"0: a\"\n  }\n}",
    tests: [
      { args: [["a", "b"]], expected: ["0: a", "1: b"] },
      { args: [[]], expected: [] },
    ]
  },
  {
    id: 55, level: 5, title: "Implement search filtering in a list",
    desc: "Return items whose name contains the query (case-insensitive).",
    fn: "searchFilter", sig: "searchFilter(items, query)",
    js: "function searchFilter(items, query) {\n  // items are strings\n}",
    java: "public class Main {\n  public static String[] searchFilter(String[] items, String query) {\n    // case-insensitive contains\n  }\n}",
    tests: [
      { args: [["Apple", "Banana", "Cherry"], "an"], expected: ["Banana"] },
      { args: [["Apple", "Banana"], "a"], expected: ["Apple", "Banana"] },
    ]
  },
  {
    id: 56, level: 5, title: "Create a form with controlled inputs",
    desc: "Given fields {name,email} and an update {key,value}, return the new fields object.",
    fn: "controlledForm", sig: "controlledForm(fields, update)",
    js: "function controlledForm(fields, update) {\n  // return updated fields\n}",
    java: "public class Main {\n  public static String controlledForm(String fields, String key, String value) {\n    // JSON string in, JSON string out\n  }\n}",
    tests: [
      { args: [{ name: "", email: "" }, { key: "name", value: "Ann" }], expected: { name: "Ann", email: "" } },
      { args: [{ name: "Bo", email: "b@x.com" }, { key: "email", value: "new@x.com" }], expected: { name: "Bo", email: "new@x.com" } },
    ]
  },
  {
    id: 57, level: 5, title: "Add and delete items from a todo list",
    desc: "Given todos and an action {type, text/index}, return updated todos.",
    fn: "todo", sig: "todo(todos, action)",
    js: "function todo(todos, action) {\n  // add text or delete index\n}",
    java: "public class Main {\n  public static String[] todo(String[] todos, String action, String value) {\n    // action add/delete\n  }\n}",
    tests: [
      { args: [["a"], { type: "add", text: "b" }], expected: ["a", "b"] },
      { args: [["a", "b"], { type: "delete", index: 0 }], expected: ["b"] },
    ]
  },
  {
    id: 58, level: 5, title: "Implement a checkbox select-all functionality",
    desc: "Given checked booleans and selectAll, return updated booleans.",
    fn: "selectAll", sig: "selectAll(checked, selectAll)",
    js: "function selectAll(checked, selectAll) {\n  // your code here\n}",
    java: "public class Main {\n  public static boolean[] selectAll(boolean[] checked, boolean selectAll) {\n    // your code here\n  }\n}",
    tests: [
      { args: [[true, false], true], expected: [true, true] },
      { args: [[true, true], false], expected: [false, false] },
    ]
  },
  {
    id: 59, level: 5, title: "Fetch API data using useEffect",
    desc: "Given a list of fetched posts and a limit, return the limited list.",
    fn: "fetchPosts", sig: "fetchPosts(posts, limit)",
    js: "function fetchPosts(posts, limit) {\n  // your code here\n}",
    java: "public class Main {\n  public static String[] fetchPosts(String[] posts, int limit) {\n    // your code here\n  }\n}",
    tests: [
      { args: [["p1", "p2", "p3"], 2], expected: ["p1", "p2"] },
      { args: [["p1"], 5], expected: ["p1"] },
    ]
  },
  {
    id: 60, level: 5, title: "Display loading and error states while fetching API data",
    desc: "Given status ('loading','error','success') and data, return a display string.",
    fn: "fetchState", sig: "fetchState(status, data)",
    js: "function fetchState(status, data) {\n  // 'Loading...', 'Error!' or data\n}",
    java: "public class Main {\n  public static String fetchState(String status, String data) {\n    // same display strings\n  }\n}",
    tests: [
      { args: ["loading", null], expected: "Loading..." },
      { args: ["error", null], expected: "Error!" },
      { args: ["success", "Done"], expected: "Done" },
    ]
  },
];

const LEVELS = [
  { id: 1, name: "Basic JavaScript", color: "#60a5fa" },
  { id: 2, name: "Arrays and Strings", color: "#a78bfa" },
  { id: 3, name: "Methods and Logic", color: "#34d399" },
  { id: 4, name: "Objects and Practical", color: "#fbbf24" },
  { id: 5, name: "Basic React Coding", color: "#f472b6" },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { PROBLEMS, LEVELS };
} else if (typeof window !== "undefined") {
  window.PROBLEMS = PROBLEMS;
  window.LEVELS = LEVELS;
}
