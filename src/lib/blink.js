import { CODE_CHECKS } from './codeChecks'
import { runTestCases } from './judge'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const TEMPLATES = {
  cp1: [
    {
      title: 'Personal Info Card',
      description: 'Store a person\'s name, age, and favorite subject in variables, then print them as a neat info card.',
      instructions:
        '1. Declare three variables.\n2. Print each value on its own line.\n3. Match the sample format exactly.',
      pythonStarter: 'name = ""\nage = 0\nsubject = ""\n\n# Print the info card\n',
    },
    {
      title: 'Temperature Converter',
      description: 'Convert a Celsius value to Fahrenheit and print the result.',
      instructions:
        'Use the formula F = C x 9/5 + 32.\nPrint the result rounded to one decimal place.',
      pythonStarter: 'celsius = float(input())\n\n# Convert and print\n',
    },
  ],
  cp2: [
    {
      title: 'Count the Vowels',
      description: 'Read a word and count how many vowels it contains using a loop.',
      instructions:
        '1. Loop through each character.\n2. Count a, e, i, o, u (case-insensitive).\n3. Print the total count.',
      pythonStarter: 'word = input().lower()\ncount = 0\n\n# Count vowels with a loop\n',
    },
    {
      title: 'Find the Largest',
      description: 'Read a list of numbers and print the largest value without using max().',
      instructions:
        '1. Read space-separated numbers.\n2. Use a loop to track the largest value seen so far.\n3. Print the largest.',
      pythonStarter: 'values = list(map(int, input().split()))\n\n# Find the largest value\n',
    },
  ],
  cp3: [
    {
      title: 'Power Function',
      description: 'Write a recursive function power(base, exp) that returns base raised to exp.',
      instructions:
        '1. Handle exp = 0 as the base case.\n2. Do not use the ** operator.\n3. Print the result.',
      pythonStarter: 'def power(base, exp):\n    pass\n\nprint(power(int(input()), int(input())))\n',
    },
    {
      title: 'Palindrome Checker',
      description: 'Write a function that checks whether a word reads the same forwards and backwards.',
      instructions:
        '1. Return True or False.\n2. Print "Palindrome" or "Not a palindrome".',
      pythonStarter: 'def is_palindrome(word):\n    pass\n\nprint(is_palindrome(input()))\n',
    },
  ],
  cp4: [
    {
      title: 'Library Book Class',
      description: 'Create a Book class with a title, author, and borrowed status, plus borrow() and return_book() methods.',
      instructions:
        '1. Track whether the book is borrowed.\n2. borrow() marks it borrowed; calling it twice prints "Already borrowed".\n3. return_book() makes it available again.',
      pythonStarter: 'class Book:\n    pass\n',
    },
    {
      title: 'Shape Area Classes',
      description: 'Create a base Shape class and Circle/Rectangle subclasses that implement area().',
      instructions:
        '1. Use inheritance.\n2. Each subclass overrides area().\n3. Print the area of one circle and one rectangle.',
      pythonStarter: 'class Shape:\n    pass\n',
    },
  ],
  cp5: [
    {
      title: 'Binary Search',
      description: 'Implement binary search on a sorted list and return the index of a target, or -1 if absent.',
      instructions:
        '1. Do not use the built-in index() or in operator.\n2. Return the index of the target.\n3. Print the result.',
      pythonStarter:
        'def binary_search(values, target):\n    pass\n\nvalues = list(map(int, input().split()))\ntarget = int(input())\nprint(binary_search(values, target))\n',
    },
    {
      title: 'Word Frequency',
      description: 'Count how many times each word appears in a sentence using a dictionary.',
      instructions:
        '1. Split the sentence into words.\n2. Count each word with a dictionary.\n3. Print each word and count in first-seen order.',
      pythonStarter: 'sentence = input().lower().split()\n\n# Build a frequency dictionary\n',
    },
  ],
}

const POINTS = { easy: 20, medium: 30, hard: 40 }

function starterFor(language, pythonStarter) {
  if (!language || language === 'Python') return pythonStarter
  const skeletons = {
    'C++':
      '#include <iostream>\nusing namespace std;\n\nint main() {\n    // TODO: read input and solve the problem\n    return 0;\n}\n',
    Java:
      'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // TODO: read input and solve the problem\n    }\n}\n',
    JavaScript: '// TODO: read input and solve the problem\n',
    PHP: '<?php\n// TODO: read input and solve the problem\n',
    C: '#include <stdio.h>\n\nint main() {\n    // TODO: read input and solve the problem\n    return 0;\n}\n',
  }
  return skeletons[language] || pythonStarter
}

function clip(text = '', max = 220) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max).trim()}…` : clean
}

function firstMeaningfulLine(text = '') {
  return text.split('\n').map((line) => line.trim()).find(Boolean) || ''
}

const PROBLEM_RULES = [
  { match: /recurs|factorial|fibonacci|base case/i, template: TEMPLATES.cp3[0] },
  { match: /palindrome/i, template: TEMPLATES.cp3[1] },
  { match: /inherit|subclass|shape/i, template: TEMPLATES.cp4[1] },
  { match: /\bclass(?:es)?\b|\bobjects?\b|\boop\b|\bmethods?\b/i, template: TEMPLATES.cp4[0] },
  { match: /binary search/i, template: TEMPLATES.cp5[0] },
  { match: /frequency|dictionary/i, template: TEMPLATES.cp5[1] },
  { match: /loop|vowel|iteration/i, template: TEMPLATES.cp2[0] },
  { match: /largest|array|list|maximum/i, template: TEMPLATES.cp2[1] },
  { match: /variable|data type|info card/i, template: TEMPLATES.cp1[0] },
  { match: /temperature|celsius|fahrenheit/i, template: TEMPLATES.cp1[1] },
]

function pickTemplate(source, subjectId) {
  const rule = PROBLEM_RULES.find((item) => item.match.test(source))
  if (rule) return rule.template
  const bank = TEMPLATES[subjectId] || TEMPLATES.cp1
  return bank[Math.floor(Math.random() * bank.length)]
}

export async function generateProblem({
  lesson,
  material = '',
  fileName = '',
  subjectId,
  difficulty = 'medium',
  language = 'Python',
}) {
  await wait(1100)
  const source = [lesson, material].filter(Boolean).join('\n')
  const template = pickTemplate(source, subjectId)
  const context = source.trim()
    ? `Based on your lesson${fileName ? ` (${fileName})` : ''}: ${clip(source, 220)}`
    : ''

  return {
    title: template.title,
    description: context ? `${context}\n\n${template.description}` : template.description,
    instructions: template.instructions,
    starterCode: starterFor(language, template.pythonStarter),
    language,
    points: POINTS[difficulty] || 30,
  }
}

const LESSON_TOPICS = [
  {
    match: /recurs|base case|factorial|fibonacci|call itself/i,
    title: 'Recursion and Base Cases',
    summary: 'Solve a problem by calling a smaller version of itself, and learn why every recursive function needs a stopping point.',
    minutes: 12,
    objectives: [
      'Identify the base case that stops the recursion',
      'Trace how each recursive call changes the input',
      'Write and test a simple recursive function',
    ],
    paragraphs: [
      'A recursive function solves a problem by calling itself with a smaller input. The base case is the simplest version that can be answered directly; without it, the function would keep calling itself forever.',
      'Trace the calls on paper: write the input for each call and mark where the base case returns. Then follow the return values back up to the original call.',
    ],
    example: {
      file: 'countdown.py',
      code: `def countdown(n):
    if n == 0:
        print("Done")
        return
    print(n)
    countdown(n - 1)

countdown(3)`,
    },
    tip: 'Test the base case first. If a recursive function runs forever, look for a base case that is never reached.',
    quiz: [
      {
        question: 'What is the purpose of a base case in a recursive function?',
        options: ['To make the function run faster', 'To stop the recursive calls', 'To print the final answer', 'To declare a variable'],
        answer: 1,
        explanation: 'The base case returns without making another recursive call, so the recursion stops.',
      },
      {
        question: 'What does this program print first?',
        code: 'def down(n):\n    if n == 0:\n        return\n    print(n)\n    down(n - 1)\n\ndown(3)',
        options: ['0', '1', '3', 'Nothing'],
        answer: 2,
        explanation: 'down(3) prints 3 before it calls down(2).',
      },
    ],
  },
  {
    match: /\bclass(?:es)?\b|\bobjects?\b|\boop\b|\bmethods?\b|\battributes?\b|\bconstructors?\b|inherit/i,
    title: 'Classes and Objects',
    summary: 'Group related data and behaviour into a class, then create objects that keep their own state.',
    minutes: 12,
    objectives: [
      'Define a class with an initializer and methods',
      'Create objects from a class',
      'Explain how self stores an object\'s own data',
    ],
    paragraphs: [
      'A class is a blueprint for an object. The __init__ method runs when an object is created and attaches starting values to self. Regular methods can then read or change that state.',
      'Each object keeps its own copy of the attributes. Calling a method on one object does not change the others, which is what makes classes useful for modelling real things.',
    ],
    example: {
      file: 'book.py',
      code: `class Book:
    def __init__(self, title):
        self.title = title
        self.borrowed = False

    def borrow(self):
        self.borrowed = True

book = Book("Python Basics")
book.borrow()
print(book.borrowed)`,
    },
    tip: 'Read self.attribute as "this object\'s attribute". If a method forgets self, it will not see the object\'s data.',
    quiz: [
      {
        question: 'What does this program print?',
        code: 'class Book:\n    def __init__(self, title):\n        self.title = title\n        self.borrowed = False\n\n    def borrow(self):\n        self.borrowed = True\n\nbook = Book("Python Basics")\nbook.borrow()\nprint(book.borrowed)',
        options: ['False', 'True', 'Python Basics', 'An error'],
        answer: 1,
        explanation: 'borrow() sets self.borrowed to True before the value is printed.',
      },
      {
        question: 'When does __init__ run?',
        options: ['Every time a method is called', 'When the class is defined', 'When a new object is created', 'Only when print() is called'],
        answer: 2,
        explanation: '__init__ runs automatically when an object is created from the class.',
      },
    ],
  },
  {
    match: /function|def\b|return|parameter|reusable|scope/i,
    title: 'Writing Reusable Functions',
    summary: 'Turn a repeated task into a function that takes inputs, returns a result, and can be tested on its own.',
    minutes: 10,
    objectives: [
      'Define a function with parameters',
      'Return a value instead of printing inside the function',
      'Call the function with different inputs',
    ],
    paragraphs: [
      'A function gives a name to a block of code. Parameters receive the inputs, and return sends a result back to the caller. Calling the function runs the block without repeating the code.',
      'Keep one job per function. A function that only calculates a value is easier to reuse than one that calculates, prints, and changes global variables at the same time.',
    ],
    example: {
      file: 'greeting.py',
      code: `def greet(name):
    return f"Hello, {name}!"

message = greet("Ada")
print(message)`,
    },
    tip: 'Print inside the function when you are debugging. Return when the caller may need the value later.',
    quiz: [
      {
        question: 'What is the difference between return and print?',
        options: ['They do the same thing', 'return sends a value back; print displays it', 'print sends a value back; return displays it', 'Only print can be used inside a function'],
        answer: 1,
        explanation: 'return hands a value to the caller. print only writes text to the screen.',
      },
      {
        question: 'What does this code print?',
        code: 'def double(n):\n    return n * 2\n\nprint(double(4))',
        options: ['4', '8', 'n * 2', 'Nothing'],
        answer: 1,
        explanation: 'double(4) returns 8, and print displays that returned value.',
      },
    ],
  },
  {
    match: /conditional|if\b|else|elif|decision|comparison|pass or fail/i,
    title: 'Making Decisions with Conditionals',
    summary: 'Use if, elif, and else so a program can choose between paths based on a condition.',
    minutes: 10,
    objectives: [
      'Write an if / else statement',
      'Compare values with operators such as >= and !=',
      'Use indentation to define each branch',
    ],
    paragraphs: [
      'Conditionals let a program make a choice. The if block runs when its condition is true; otherwise the else block runs. Use elif when there are more than two possibilities.',
      'Indentation marks the block that belongs to each branch. Common comparisons are == (equal), != (not equal), >, <, >=, and <=.',
    ],
    example: {
      file: 'pass_or_fail.py',
      code: `grade = int(input())

if grade >= 75:
    print("Pass")
else:
    print("Fail")`,
    },
    tip: 'Trace the program with a value that passes and a value that fails so both branches get tested.',
    quiz: [
      {
        question: 'What is printed when grade is 60?',
        code: 'grade = 60\n\nif grade >= 75:\n    print("Pass")\nelse:\n    print("Fail")',
        options: ['Pass', 'Fail', 'Nothing', 'An error'],
        answer: 1,
        explanation: '60 is less than 75, so the else block runs.',
      },
      {
        question: 'Which operator means "not equal"?',
        options: ['==', '!=', '>=', '='],
        answer: 1,
        explanation: '!= checks that two values are different. == checks that they are equal.',
      },
    ],
  },
  {
    match: /loop|for\b|while\b|iteration|counter|accumulator|repeat/i,
    title: 'Loops and Accumulators',
    summary: 'Repeat a block of code and use an accumulator to build up a result one step at a time.',
    minutes: 10,
    objectives: [
      'Write a for loop over a range of values',
      'Trace how a loop changes a variable on each pass',
      'Use an accumulator to calculate a total',
    ],
    paragraphs: [
      'A loop repeats a block of code. A for loop is useful when you know the sequence to walk through; a while loop repeats as long as a condition stays true.',
      'An accumulator starts with a value such as total = 0 and updates on every pass. Trace the total after each iteration to confirm the loop is doing what you expect.',
    ],
    example: {
      file: 'total.py',
      code: `total = 0

for number in range(1, 6):
    total = total + number

print(total)`,
    },
    tip: 'When a loop gives the wrong total, print the accumulator inside the loop to see where it starts going off track.',
    quiz: [
      {
        question: 'What does this program print?',
        code: 'total = 0\nfor number in range(1, 6):\n    total = total + number\nprint(total)',
        options: ['5', '10', '15', '21'],
        answer: 2,
        explanation: 'range(1, 6) produces 1, 2, 3, 4, and 5, which add up to 15.',
      },
      {
        question: 'What values does range(1, 5) produce?',
        options: ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4', '5 only'],
        answer: 0,
        explanation: 'The start is included and the stop value is excluded, so the sequence stops at 4.',
      },
    ],
  },
  {
    match: /list|array|index|append|element|collection/i,
    title: 'Working with Lists',
    summary: 'Store a collection of values, access items by index, and loop over the list to process each one.',
    minutes: 10,
    objectives: [
      'Create a list and read items by index',
      'Add items with append',
      'Loop over a list to calculate a result',
    ],
    paragraphs: [
      'A list stores several values in order. Indexes start at 0, so the first item is at index 0 and the last item is at len(list) - 1. append adds a new item to the end.',
      'When you process a list with a loop, take one item at a time. This keeps the logic simple and avoids hard-coding positions that may change.',
    ],
    example: {
      file: 'average.py',
      code: `scores = [82, 91, 76, 88]
total = 0

for score in scores:
    total += score

print(total / len(scores))`,
    },
    tip: 'Before running a list algorithm, write the indexes and values on paper. Check the first and last item separately.',
    quiz: [
      {
        question: 'What is scores[0] in this list?',
        code: 'scores = [82, 91, 76, 88]',
        options: ['76', '82', '88', '91'],
        answer: 1,
        explanation: 'Index 0 always refers to the first item in the list.',
      },
      {
        question: 'What does append do?',
        options: ['Removes the last item', 'Adds an item to the end', 'Sorts the list', 'Returns the first item'],
        answer: 1,
        explanation: 'append adds one new item to the end of an existing list.',
      },
    ],
  },
  {
    match: /string|character|concatenat|slice|text processing/i,
    title: 'Working with Strings',
    summary: 'Read, slice, and combine text, then format output so it is easy for a person to read.',
    minutes: 10,
    objectives: [
      'Access individual characters and slices of a string',
      'Join strings and variables into a message',
      'Use len() to inspect a string',
    ],
    paragraphs: [
      'A string is a sequence of characters. Indexing returns one character, while slicing returns a range. The end of a slice is excluded, just like the stop value in range.',
      'An f-string lets you place a variable inside text by adding f before the quotes and wrapping the variable in braces.',
    ],
    example: {
      file: 'slices.py',
      code: `word = "Python"

print(word[0])
print(word[1:4])
print(len(word))`,
    },
    tip: 'Check slices with small examples: word[1:4] starts at index 1 and stops before index 4.',
    quiz: [
      {
        question: 'What does word[1:4] return for "Python"?',
        code: 'word = "Python"\nprint(word[1:4])',
        options: ['Pyt', 'yth', 'ytho', 'tho'],
        answer: 1,
        explanation: 'The slice includes indexes 1, 2, and 3, which are y, t, and h.',
      },
      {
        question: 'What is the length of "code"?',
        code: 'print(len("code"))',
        options: ['3', '4', '5', 'An error'],
        answer: 1,
        explanation: 'The string has four characters: c, o, d, and e.',
      },
    ],
  },
  {
    match: /variable|data type|integer|float|boolean|f-string/i,
    title: 'Variables and Data Types',
    summary: 'Store values in variables and choose the right data type for each value.',
    minutes: 10,
    objectives: [
      'Create variables with the = operator',
      'Tell the difference between int, float, str, and bool',
      'Combine values into a readable message',
    ],
    paragraphs: [
      'A variable is a name that stores a value. Use = to assign it. Python works out the type from the value: whole numbers are int, decimals are float, text is str, and True/False are bool.',
      'Use clear lowercase names with underscores, such as student_name. Print the values separately first, then combine them into a sentence.',
    ],
    example: {
      file: 'profile.py',
      code: `name = "Ada"
age = 18
average = 92.5

print(name)
print(age)
print(average)`,
    },
    tip: 'If you are unsure about a value\'s type, print type(value) and check it before doing arithmetic.',
    quiz: [
      {
        question: 'What data type is 92.5?',
        options: ['int', 'float', 'str', 'bool'],
        answer: 1,
        explanation: 'Numbers with a decimal point are floats. Whole numbers such as 18 are ints.',
      },
      {
        question: 'What does this code print?',
        code: 'name = "Ada"\nprint(f"Hi, {name}")',
        options: ['Hi, name', 'Hi, Ada', 'Ada', 'An error'],
        answer: 1,
        explanation: 'The f-string replaces {name} with the value stored in the variable.',
      },
    ],
  },
  {
    match: /.*/,
    title: 'Working Through a New Problem',
    summary: 'Read the problem carefully, identify inputs and outputs, then build and test a small solution.',
    minutes: 10,
    objectives: [
      'Describe the inputs and expected output of a problem',
      'Break the solution into small steps',
      'Test the solution with more than one input',
    ],
    paragraphs: [
      'Start by restating the problem in your own words. Identify what goes in, what should come out, and any rules in between. A clear plan makes the code easier to write.',
      'Build the smallest version that works, then test it with a normal input and an edge case. Read any error message from the bottom up to find the line that caused it.',
    ],
    example: {
      file: 'process.py',
      code: `def process(values):
    total = 0
    for value in values:
        total += value
    return total

print(process([3, 5, 7]))`,
    },
    tip: 'If you get stuck, solve one small case by hand first. The steps you used become the steps for the program.',
    quiz: [
      {
        question: 'What should you do first when solving a new problem?',
        options: ['Write code immediately', 'Identify the inputs and expected output', 'Submit without testing', 'Delete the starter code'],
        answer: 1,
        explanation: 'A quick plan of inputs, outputs, and rules prevents most wrong turns.',
      },
      {
        question: 'Why test with a small input first?',
        options: ['It is the only input allowed', 'It is easier to trace by hand', 'It skips the output check', 'It makes the code shorter'],
        answer: 1,
        explanation: 'A small input is easy to work through manually, so mistakes are easier to find.',
      },
    ],
  },
]

function extractCode(text = '') {
  const fenced = text.match(/```[^\n]*\n([\s\S]*?)```/)
  if (fenced && fenced[1].trim()) return fenced[1].trim().slice(0, 1200)
  const lines = text.split('\n')
  const codeLines = lines.filter(
    (line) =>
      /^\s{2,}\S/.test(line) ||
      /^(def|class|for|while|if|elif|else|print|function|const|let|var|public|private|#include|import)\b/.test(
        line.trim(),
      ),
  )
  return codeLines.length >= 2 ? codeLines.join('\n').trim().slice(0, 1200) : ''
}

function lessonTitle(description, topic) {
  const line = firstMeaningfulLine(description)
    .replace(/^(create|make|draft|write)\s+(a\s+)?(lesson|module)\s+(about|on)\s+/i, '')
    .replace(/[.!?:;]+$/, '')
  if (line.length >= 3 && line.length <= 60 && line.split(/\s+/).length <= 8) {
    return line.charAt(0).toUpperCase() + line.slice(1)
  }
  return topic.title
}

export async function generateLesson({
  description = '',
  material = '',
  fileName = '',
  language = 'Python',
}) {
  await wait(1300)
  const source = [description, material].filter(Boolean).join('\n')
  const topic = LESSON_TOPICS.find((item) => item.match.test(source)) || LESSON_TOPICS[LESSON_TOPICS.length - 1]
  const focus = clip(firstMeaningfulLine(description) || firstMeaningfulLine(material), 160)
  const code = extractCode(material)

  return {
    title: lessonTitle(description, topic),
    summary: focus || topic.summary,
    minutes: topic.minutes,
    objectives: topic.objectives,
    paragraphs: topic.paragraphs,
    example: code ? { file: fileName || 'attachment.txt', code } : topic.example,
    tip: topic.tip,
    quiz: topic.quiz,
    language,
    custom: true,
  }
}

export async function customizeLesson({ lesson, request }) {
  await wait(900)
  const clean = request.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '')
  const lower = clean.toLowerCase()
  const notes = []

  if (/simpl|easy|beginner|slow/.test(lower)) {
    notes.push('We will go through this lesson step by step and define each new term before using it.')
  }
  if (/example|real.world|scenario|situation/.test(lower)) {
    notes.push('We will spend extra time on a real-world example that connects this topic to something familiar.')
  }
  if (/quiz|question|practice|test/.test(lower)) {
    notes.push('We will review the quiz answers together and discuss why each option is correct or incorrect.')
  }
  if (/error|mistake|debug|confus/.test(lower)) {
    notes.push('We will pause on common mistakes and see how to spot and fix them.')
  }
  if (/challenge|advanced|fast|extra/.test(lower)) {
    notes.push('There is a short challenge for students who finish early.')
  }
  if (notes.length === 0) {
    notes.push(`This lesson focuses on: ${clean}.`)
  }

  return {
    note: notes.join(' '),
    reply: `Done — I applied your focus to "${lesson.title}". Review the lesson preview above, then publish when it looks right.`,
  }
}

const TEST_CASE_BANK = [
  {
    match: /hello,?\s*world/i,
    cases: [{ input: '', expectedOutput: 'Hello, World!' }],
  },
  {
    match: /greeting|ask for a name/i,
    cases: [{ input: 'Ada', expectedOutput: 'Hello, Ada!' }],
  },
  {
    match: /personal info|info card/i,
    cases: [{ input: '', expectedOutput: 'Ada\n18\nMath' }],
  },
  {
    match: /variables|data types|student record/i,
    cases: [{ input: '', expectedOutput: 'Ada\n18\n92.5' }],
  },
  {
    match: /pass or fail|pass\/fail|conditionals/i,
    cases: [
      { input: '82', expectedOutput: 'Pass' },
      { input: '60', expectedOutput: 'Fail' },
      { input: '75', expectedOutput: 'Pass' },
    ],
    checks: ['conditional'],
  },
  {
    match: /temperature|celsius|fahrenheit/i,
    cases: [
      { input: '100', expectedOutput: '212.0' },
      { input: '0', expectedOutput: '32.0' },
    ],
  },
  {
    match: /calculator|operator/i,
    cases: [
      { input: '2\n+\n3', expectedOutput: '5' },
      { input: '7\n*\n6', expectedOutput: '42' },
      { input: '9\n-\n4', expectedOutput: '5' },
    ],
    checks: ['conditional'],
  },
  {
    match: /triangle|pyramid|stars/i,
    cases: [
      { input: '3', expectedOutput: '*\n**\n***' },
      { input: '1', expectedOutput: '*' },
    ],
    checks: ['nestedLoop'],
  },
  {
    match: /sum/i,
    cases: [
      { input: '5', expectedOutput: '15' },
      { input: '1', expectedOutput: '1' },
    ],
    checks: ['loop', 'noSum'],
  },
  {
    match: /prime/i,
    cases: [
      { input: '7', expectedOutput: 'Prime' },
      { input: '8', expectedOutput: 'Not Prime' },
    ],
    checks: ['loop'],
  },
  {
    match: /fibonacci|\bfib\b/i,
    cases: [
      { input: '0', expectedOutput: '0' },
      { input: '6', expectedOutput: '8' },
      { input: '10', expectedOutput: '55' },
    ],
    checks: ['function', 'recursion', 'noLoop'],
  },
  {
    match: /palindrome/i,
    cases: [
      { input: 'racecar', expectedOutput: 'Palindrome' },
      { input: 'hello', expectedOutput: 'Not a palindrome' },
    ],
    checks: ['function'],
  },
  {
    match: /bubble sort|sort a list|sort the list|sorting/i,
    cases: [
      { input: '5 3 1 4 2', expectedOutput: '1 2 3 4 5' },
      { input: '2 2 1', expectedOutput: '1 2 2' },
    ],
    checks: ['nestedLoop', 'noSort'],
  },
  {
    match: /binary search/i,
    cases: [
      { input: '1 3 5 7 9\n5', expectedOutput: '2' },
      { input: '1 3 5\n4', expectedOutput: '-1' },
    ],
    checks: ['loop'],
  },
  {
    match: /vowel/i,
    cases: [
      { input: 'education', expectedOutput: '5' },
      { input: 'xyz', expectedOutput: '0' },
    ],
    checks: ['loop'],
  },
  {
    match: /largest|find the max|maximum value/i,
    cases: [
      { input: '3 9 2', expectedOutput: '9' },
      { input: '4 4 1', expectedOutput: '4' },
    ],
    checks: ['loop', 'noMax'],
  },
  {
    match: /word frequency|frequency|dictionary/i,
    cases: [{ input: 'the cat the', expectedOutput: 'the 2\ncat 1' }],
    checks: ['loop', 'dictionary'],
  },
  {
    match: /power function|power\s*\(/i,
    cases: [
      { input: '2\n5', expectedOutput: '32' },
      { input: '3\n0', expectedOutput: '1' },
    ],
    checks: ['function', 'recursion'],
  },
  {
    match: /reverse/i,
    cases: [{ input: '1 2 3', expectedOutput: '3 2 1' }],
    checks: ['loop'],
  },
  {
    match: /\bclass(es)?\b/i,
    cases: [],
    checks: ['class', 'init'],
  },
]

export async function generateTestCases({ title = '', description = '', instructions = '' }) {
  await wait(900)
  const text = [title, description, instructions].join('\n')
  const entry = TEST_CASE_BANK.find((item) => item.match.test(text))
  if (!entry) return []
  return [
    ...(entry.cases || []).map((testCase) => ({ type: 'output', ...testCase })),
    ...(entry.checks || []).map((check) => ({
      type: 'code',
      check,
      label: CODE_CHECKS[check].label,
    })),
  ]
}

function analyze(activity, code) {
  const text = code || ''
  const notes = []
  const review = []
  const subject = activity?.subjectId

  if (!text.trim()) notes.push('Your submission is empty, so start by writing the smallest working version you can.')

  if (subject === 'cp2') {
    if (!/\b(for|while)\b/.test(text)) {
      notes.push('This activity is about loops, but I do not see a for or while loop in your code.')
      review.push('for and while loops, and how to update a counter inside them')
    }
    if (/\bsum\s*\(/.test(text)) {
      notes.push('You reached for the built-in sum(). Try computing the total manually with a loop so you practice the pattern.')
      review.push('accumulator patterns (total = total + value)')
    }
  }

  if (subject === 'cp3') {
    if (!/\bdef\b/.test(text)) {
      notes.push('The problem expects a function, but your code does not define one yet.')
      review.push('defining functions and returning values')
    }
    if (activity?.title?.toLowerCase().includes('reverse') && /\[::-1\]|\.reverse\s*\(/.test(text)) {
      notes.push('You used a shortcut to reverse. Try doing it with your own loop so you understand the mechanics.')
      review.push('indexing from the end of a list')
    }
    if (/fib/i.test(activity?.title || '') && !/\breturn\b/.test(text)) {
      notes.push('Recursive functions need a base case and a return statement. Check that both are present.')
      review.push('base cases and recursive calls')
    }
  }

  if (subject === 'cp4') {
    if (!/\bclass\b/.test(text)) {
      notes.push('The task is about classes, but I do not see a class definition yet.')
      review.push('class definitions, __init__, and methods')
    }
    if (/\bpass\b/.test(text)) {
      notes.push('There is still a pass placeholder in your code, which means a part of the solution is unfinished.')
      review.push('filling in methods and attributes')
    }
  }

  if (subject === 'cp5') {
    if (activity?.title?.toLowerCase().includes('bubble') && !/\bfor\b|\bwhile\b/.test(text)) {
      notes.push('Bubble sort needs a loop that compares neighbouring values and swaps them.')
      review.push('nested loops and swapping values')
    }
  }

  if (/range\s*\(\s*len\s*\([^)]*\)\s*-\s*1/.test(text)) {
    notes.push('Your loop walks the list backwards with hand-computed bounds. That is a common place for off-by-one errors.')
    review.push('loop boundaries and reverse iteration')
  }

  if (/\w+\s*\[\s*\w+\s*\]/.test(text)) {
    notes.push('You index the list manually in several places. Double-check that every index stays in range.')
    review.push('array indexing and bounds checking')
  }

  if (!/\bprint\s*\(|console\.log|cout|System\.out/.test(text)) {
    notes.push('I do not see any output statement, so the program may not print anything.')
    review.push('printing output in the expected format')
  }

  if (notes.length === 0) {
    notes.push('Your structure looks reasonable at a glance. Focus on edge cases: empty input, single values, and the exact output format.')
    review.push('testing edge cases and matching the expected output')
  }

  return { notes, review }
}

export async function studentBlinkReply({ activity, code, question, subject }) {
  await wait(900)
  const { notes, review } = analyze(activity, code)
  const q = (question || '').toLowerCase()

  const wantsReview = /learn|review|study|improve|topic|lesson/.test(q)
  const wantsMistake = /wrong|mistake|error|bug|why|where/.test(q)

  const lines = []
  lines.push(`Let's look at "${activity?.title || 'this activity'}" together.`)

  if (wantsMistake || !wantsReview) {
    lines.push('')
    lines.push('What I noticed in your submission:')
    notes.forEach((n) => lines.push(`- ${n}`))
  }

  if (wantsReview || wantsMistake) {
    lines.push('')
    lines.push('What I would review next:')
    review.forEach((r) => lines.push(`- ${r}`))
  }

  lines.push('')
  lines.push(
    subject
      ? `Review the feedback above and keep practicing with small test cases to solidify your understanding.`
      : 'Try reworking one small piece at a time, then run it again.',
  )
  lines.push('')
  lines.push('I will guide you toward the answer, but I will not hand you the full solution — that part is yours to write.')

  return lines.join('\n')
}

export async function instructorFeedback({ activity, submission }) {
  await wait(800)
  const { notes } = analyze(activity, submission?.code)
  const grade = submission?.grade
  const opener =
    grade == null
      ? 'Thanks for submitting.'
      : grade >= 90
        ? 'Excellent work overall.'
        : grade >= 75
          ? 'Good attempt overall.'
          : 'This needs another pass.'

  const body = notes.slice(0, 2).join(' ')
  return `${opener} ${body} Review the relevant topic to keep improving.`
}

// shortcut: explanations are regex heuristics because there is no LLM; replace with a real model when available.
const FAILURE_TOPICS = {
  output: {
    label: 'Missing or incorrect output',
    topic: 'printing and output formatting',
    advice: 'Check that the program prints the result and matches the expected format exactly.',
  },
  conditional: {
    label: 'Incorrect conditional logic',
    topic: 'conditional logic and boundary values',
    advice: 'Trace both branches for the failing input, including the boundary value.',
  },
  loop: {
    label: 'Incorrect loop logic',
    topic: 'loop bounds and accumulators',
    advice: 'Trace the first and last pass of the loop and check the starting and stopping values.',
  },
  nestedLoop: {
    label: 'Incorrect nested loop logic',
    topic: 'nested loops and row patterns',
    advice: 'Check how many times the inner loop runs for each row.',
  },
  function: {
    label: 'Incorrect function structure',
    topic: 'function definitions and return values',
    advice: 'Check that the function is defined, called, and returns the value the caller prints.',
  },
  recursion: {
    label: 'Incorrect recursion',
    topic: 'recursion and base cases',
    advice: 'Check the base case and make sure every call moves closer to it.',
  },
  class: {
    label: 'Incorrect class structure',
    topic: 'classes, __init__, and methods',
    advice: 'Check the class definition, initializer, and method behaviour.',
  },
  dictionary: {
    label: 'Incorrect counting logic',
    topic: 'dictionaries and counting',
    advice: 'Check how keys are added and how counts are updated.',
  },
  constraint: {
    label: 'Activity constraint not met',
    topic: 'the activity constraints',
    advice: 'Re-read the rules in the instructions and remove the disallowed pattern.',
  },
  empty: {
    label: 'Empty submissions',
    topic: 'empty submissions',
    advice: 'Follow up with students who submitted an empty solution.',
  },
  input: {
    label: 'Incorrect result on a test input',
    topic: 'input handling and problem logic',
    advice: 'Trace the failing input by hand and compare each step with the expected result.',
  },
}

const CHECK_TOPICS = {
  loop: 'loop',
  forLoop: 'loop',
  whileLoop: 'loop',
  nestedLoop: 'nestedLoop',
  noLoop: 'constraint',
  conditional: 'conditional',
  function: 'function',
  recursion: 'recursion',
  class: 'class',
  init: 'class',
  dictionary: 'dictionary',
  noSort: 'constraint',
  noSum: 'constraint',
  noMax: 'constraint',
  output: 'output',
}

function failureTopic(activity, result, code) {
  if (result.type === 'code') return CHECK_TOPICS[result.check] || 'input'
  const source = `${activity?.title || ''} ${activity?.description || ''} ${activity?.instructions || ''}`.toLowerCase()
  if (!/\bprint\s*\(|console\.log|cout|System\.out/.test(code)) return 'output'
  if (/pass or fail|conditional|calculator|grade/.test(source)) return 'conditional'
  if (/triangle|pyramid|star|bubble|sort/.test(source)) return 'nestedLoop'
  if (/recurs|fibonacci|base case/.test(source)) return 'recursion'
  if (/sum|largest|maximum|prime|vowel|reverse|binary search/.test(source)) return 'loop'
  if (/frequency|dictionary/.test(source)) return 'dictionary'
  if (/class|account|book|shape/.test(source)) return 'class'
  if (/hello|greeting|info card|variables|temperature/.test(source)) return 'output'
  return 'input'
}

function failureDetail(activity, topic, result, code) {
  const label = result.label || 'code check'
  const input = result.input ? `input ${clip(result.input, 60)}` : 'no input'
  const expected = clip(result.expectedOutput || '', 100)
  const advice = FAILURE_TOPICS[topic]?.advice || ''

  if (result.type === 'code') {
    if (topic === 'constraint') {
      return `The check "${label}" failed because the code uses a pattern the activity asks you to avoid. Re-read the instructions and rewrite that part with the manual approach.`
    }
    if (result.check === 'conditional' && !/\bif\b/.test(code)) {
      return 'This check failed because the code has no if decision yet. Add an if/else branch for each case in the problem.'
    }
    if (result.check === 'conditional' && !/\b(else|elif)\b/.test(code)) {
      return 'This check failed because the if has no else or elif branch. Add the missing branch so the other outcome is handled too.'
    }
    if (result.check === 'loop' && !/\b(for|while)\b/.test(code)) {
      return 'This check failed because the code has no loop yet. Add a for or while loop that visits every value in the problem.'
    }
    if (result.check === 'nestedLoop' && (code.match(/\b(for|while)\b/g) || []).length < 2) {
      return 'This check failed because it needs two loops: an outer loop for the rows and an inner loop for each row. Add the missing loop.'
    }
    if (result.check === 'function' && !/\b(def|function)\s+\w+/.test(code)) {
      return 'This check failed because there is no function definition yet. Wrap the logic in a def and return the result.'
    }
    if (result.check === 'recursion' && !/\b(def|function)\s+\w+/.test(code)) {
      return 'This check failed because there is no function definition yet. Define the function first, then make it call itself.'
    }
    if (result.check === 'recursion' && !/\breturn\b/.test(code)) {
      return 'This check failed because the function never returns a value. A recursive solution needs a return for the base case and a return for the recursive step.'
    }
    if (result.check === 'class' && !/\bclass\b/.test(code)) {
      return 'This check failed because there is no class definition yet. Start with class Name: and add the methods the activity asks for.'
    }
    if (result.check === 'init' && !/\b__init__\b/.test(code)) {
      return 'This check failed because the class has no __init__ method yet. Add one so each object starts with the required attributes.'
    }
    return `The check "${label}" failed because the structure it looks for is missing or incomplete. ${advice}`
  }

  if (topic === 'output' && !/\bprint\s*\(|console\.log|cout|System\.out/.test(code)) {
    return `For ${input}, the expected output is "${expected}", but the code never prints a result. Calculate the value, then print it in the exact format the problem shows.`
  }
  if (topic === 'output') {
    return `For ${input}, the expected output is "${expected}". The code prints something different, so compare the text, punctuation, spacing, and line breaks with the expected output.`
  }
  if (topic === 'conditional') {
    const source = `${activity?.title || ''} ${activity?.description || ''}`.toLowerCase()
    if (/calculator|operator/.test(source)) {
      return `For ${input}, the expected result is "${expected}". The code is choosing the wrong operation for this input. Check that each operator has its own branch and that the two numbers are read in the right order.`
    }
    return `For ${input}, the expected result is "${expected}". The if/else comparison is likely deciding the wrong branch for this input. Check the boundary value and whether the condition needs > or >= (or < or <=).`
  }
  if (topic === 'loop' && /range\s*\(/.test(code)) {
    return `For ${input}, the expected result is "${expected}". The loop is not producing that value, so check where it starts and stops. Remember that range(1, n) stops before n, so you may need n + 1.`
  }
  if (topic === 'loop') {
    return `For ${input}, the expected result is "${expected}". Trace the loop from the first to the last pass and check that every value is included in the calculation.`
  }
  if (topic === 'nestedLoop') {
    return `For ${input}, the expected pattern is "${expected}". Check that the inner loop runs the right number of times for each row and that each row ends with a newline.`
  }
  if (topic === 'recursion') {
    return `For ${input}, the expected result is "${expected}". Trace the recursive calls and check the base case: the function may not stop at the right value or return the right result on the way back up.`
  }
  if (topic === 'class') {
    return `For ${input}, the expected result is "${expected}". Check that the object starts with the right attributes and that each method changes or returns the right value.`
  }
  if (topic === 'dictionary') {
    return `For ${input}, the expected result is "${expected}". Check that each key is added once and that a repeated word increases its existing count.`
  }
  if (topic === 'constraint') {
    return `For ${input}, the expected result is "${expected}". The code is using a pattern the activity asks you to avoid. Re-read the instructions and rewrite that part with the manual approach.`
  }
  return `For ${input}, the expected output is "${expected}", but the code produces a different result. Work through this input by hand and compare it with what each line of the code does.`
}

export function explainTestResults(activity, code) {
  return runTestCases(activity?.testCases, code).map((result, index) => {
    const topic = result.passed ? null : failureTopic(activity, result, code)
    return {
      ...result,
      index,
      topic,
      explanation: result.passed ? '' : failureDetail(activity, topic, result, code),
    }
  })
}

export async function analyzeSubmissions({ activity, submissions }) {
  await wait(1000)
  if (submissions.length === 0) {
    return { analyzed: 0, categories: [], observation: 'No submissions to analyze yet.' }
  }
  if (!activity.testCases?.length) {
    return {
      analyzed: submissions.length,
      categories: [],
      observation: 'This activity has no test cases yet, so there are no error patterns to analyze.',
    }
  }

  const counts = new Map()
  const examples = new Map()

  submissions.forEach((submission) => {
    if (!(submission.code || '').trim()) {
      counts.set('empty', (counts.get('empty') || 0) + 1)
      if (!examples.has('empty')) examples.set('empty', 'No code submitted')
      return
    }

    const counted = new Set()
    explainTestResults(activity, submission.code).forEach((result) => {
      if (result.passed) return
      const topic = result.topic
      if (counted.has(topic)) return
      counted.add(topic)
      counts.set(topic, (counts.get(topic) || 0) + 1)
      if (!examples.has(topic)) {
        examples.set(
          topic,
          result.type === 'code'
            ? result.label
            : `input ${clip(result.input || '(none)', 40)} → ${clip(result.expectedOutput || '(empty)', 60)}`,
        )
      }
    })
  })

  const categories = [...counts.entries()]
    .map(([topic, count]) => ({
      label: FAILURE_TOPICS[topic].label,
      topic: FAILURE_TOPICS[topic].topic,
      advice: FAILURE_TOPICS[topic].advice,
      example: examples.get(topic),
      count,
      percent: (count / submissions.length) * 100,
    }))
    .sort((a, b) => b.count - a.count)

  const top = categories[0]
  const observation = top
    ? `${Math.round(top.percent)}% of students struggled with ${top.topic}. ${top.advice}`
    : 'No test-case failures were detected in these submissions. Reinforce the same pattern with a slightly harder input.'

  return { analyzed: submissions.length, categories, observation }
}

function lineUsing(code, needle) {
  const index = code.split('\n').findIndex((line) => line.includes(needle))
  return index === -1 ? null : index + 1
}

// shortcut: error analysis is regex heuristics because there is no LLM; replace with a real model when available.
export async function analyzeCodeError({ language = 'Python', code = '', error = '' }) {
  await wait(900)
  const message = (error || '').trim()
  const reported = Number(message.match(/^Line (\d+):/)?.[1]) || null
  const detail = message.replace(/^Line \d+:\s*/, '')
  let line = reported
  let title = 'The code could not run'
  let explanation = `The ${language} run stopped with: ${clip(detail, 160)}`
  let fix = 'Compare the reported line with the code around it, fix the first problem, then run again.'

  if (/Execution stopped after 3 seconds|ran for too many steps|went too deep/i.test(message)) {
    title = 'The program never finished'
    explanation =
      'BLINK stopped the run because it kept repeating. A loop is probably missing a stop condition, or a recursive function is missing a base case.'
    fix =
      'Check the value that changes on every pass of the loop. For recursion, make sure every call gets closer to the base case.'
  } else if (/is not callable/i.test(message)) {
    const name = message.match(/'([^']+)' is not callable/)?.[1]
    title = `${name || 'That name'} cannot be called`
    explanation = `The code adds parentheses after ${name || 'a value'}, but that name holds a value, not a function.`
    fix = `Call a function instead, or remove the parentheses after ${name || 'the name'}.`
    line = line || (name && lineUsing(code, name))
  } else if (/is not defined/i.test(message)) {
    const name =
      message.match(/name '([^']+)' is not defined/)?.[1] ||
      message.match(/([A-Za-z_$][\w$]*)\s+is not defined/)?.[1]
    title = name ? `"${name}" is not defined yet` : 'A name is not defined'
    explanation = `The code uses ${name || 'a name'} before it has a value. It may be misspelled, defined later, or defined inside a different block.`
    fix = `Define ${name || 'it'} above this line (or fix the spelling), then run again.`
    line = line || (name && lineUsing(code, name))
  } else if (/Unterminated string|Invalid or unexpected token|Unexpected end of input/i.test(message)) {
    title = 'A string or bracket is not closed'
    explanation = 'The code starts a quote or bracket but never closes it, so the language cannot read the line.'
    fix = 'Check the quotes on the reported line, and make sure every ( [ { has a matching ) ] }.'
  } else if (/Missing a ";" after cout/i.test(message)) {
    title = 'Missing semicolon'
    explanation = 'The cout statement needs a semicolon at the end before the next statement can start.'
    fix = 'Add ; at the end of the cout line.'
  } else if (/Missing a closing|Unclosed "{"|Expected "," or "\)"/i.test(message)) {
    title = 'A bracket is not closed'
    explanation = `An opening bracket in the ${language} code never gets its closing partner.`
    fix = 'Add the missing ) ] or } on the reported line.'
  } else if (/Unexpected indent/i.test(message)) {
    title = 'Unexpected indentation'
    explanation =
      'This line is indented further than the code around it, so the preview cannot tell which block it belongs to.'
    fix = 'Line up the indentation with the block it belongs to. Python uses indentation instead of braces.'
  } else if (/Division by zero/i.test(message)) {
    title = 'Division by zero'
    explanation = 'The code divides by a value that is zero, which has no answer.'
    fix = 'Check the divisor before dividing, or skip that case when the value is 0.'
  } else if (/blocks are not supported/i.test(message)) {
    const keyword = message.match(/"([^"]+)" blocks/)?.[1] || 'if'
    title = `"${keyword}" blocks are not supported in this preview`
    explanation =
      'The in-browser preview only runs simple statements, so it cannot execute control-flow blocks like if, for, while, or class.'
    fix = 'Try the same code in the JavaScript tab, which runs for real, or simplify the example to the supported statements.'
  } else if (/input\(\) is not supported/i.test(message)) {
    title = 'The preview cannot read input'
    explanation = 'This browser preview has no keyboard input, so input() cannot wait for a value.'
    fix = 'Assign a test value to the variable directly, for example name = "Ada", then run again.'
  } else if (/is not supported in this preview/i.test(message)) {
    title = 'This feature is not available in the preview'
    explanation = `The ${language} preview does not implement that built-in or method yet.`
    fix = 'Use one of the supported built-ins, or try the same code in the JavaScript tab.'
  } else if (/could not convert .* to a number|int\(\)|float\(\)/i.test(message)) {
    title = 'A value could not become a number'
    explanation = 'The conversion received text that is not a valid number, so the result is undefined.'
    fix = 'Remove spaces or symbols from the text before converting it, or check that the value is numeric.'
  } else if (/Expected a number/i.test(message)) {
    title = 'Wrong type in a calculation'
    explanation = 'The arithmetic needs numbers, but one of the values is text or another type.'
    fix = 'Convert the value with int() or float() before using it in the calculation.'
  } else if (/expects \d+ arguments? but received/i.test(message)) {
    const call = message.match(/([A-Za-z_]\w*)\(\) expects (\d+) arguments? but received (\d+)/i)
    title = 'Wrong number of arguments'
    explanation = call
      ? `${call[1]}() needs ${call[2]} value${call[2] === '1' ? '' : 's'}, but the call passes ${call[3]}.`
      : 'A function is called with the wrong number of values.'
    fix = 'Match the call to the parameters in the function definition.'
  } else if (/Cannot read propert(?:y|ies) of (?:undefined|null)/i.test(message)) {
    const prop = message.match(/reading '([^']+)'/)?.[1]
    title = prop ? `Cannot read "${prop}"` : 'Reading a property of nothing'
    explanation = `The value before .${prop || 'property'} is undefined or null, so it has no properties to read.`
    fix = `Check that the object exists before reading .${prop || 'the property'}.`
    line = line || (prop && lineUsing(code, `.${prop}`))
  } else if (/is not a function/i.test(message)) {
    const name = message.match(/([A-Za-z_$][\w$.]*)\s+is not a function/)?.[1]
    title = `${name || 'That value'} is not a function`
    explanation = 'The code calls something that is not a function, so the call cannot run.'
    fix = 'Check the spelling of the function name and make sure the value is defined before calling it.'
    line = line || (name && lineUsing(code, name.split('.').pop()))
  } else if (/SyntaxError/i.test(message)) {
    const token = message.match(/Unexpected token '?([^'\s]+)'?/)?.[1]
    title = 'JavaScript could not read the code'
    explanation = token
      ? `The parser stopped at "${token}". Something before it is incomplete or out of place.`
      : 'The parser found a line it cannot read.'
    fix = 'Check the reported area for a missing comma, quote, bracket, or an extra symbol, then run again.'
  } else if (/could not understand|Unexpected "|expression is incomplete/i.test(message)) {
    title = 'The expression could not be read'
    explanation = `The preview could not make sense of part of the ${language} code.`
    fix = 'Check the operators, quotes, and parentheses on the reported line, then run again.'
  }

  const lines = code.split('\n')
  return {
    title,
    line,
    snippet: line && lines[line - 1] ? clip(lines[line - 1].trim(), 90) : '',
    explanation,
    fix,
  }
}
