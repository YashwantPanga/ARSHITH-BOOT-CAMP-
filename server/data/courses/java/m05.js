export default {
  n: 5,
  title: 'Loops and Algorithm Design',
  description: 'Why programs repeat work, the while loop, do-while, the for loop and its three parts, counting, summing and searching patterns, break and continue, nested loops and patterns, labelled breaks, infinite loops, and designing algorithms with pseudocode and step-wise refinement.',
  intro: 'Computers are valuable because they repeat work quickly and without getting bored. Printing 1,000 certificates, adding up a month of transactions, checking every student’s marks, or trying every number until a password rule is satisfied are all repetition. In Java, repetition is written with loops.\n\nJava has three loops: while, do-while and for, plus the enhanced for loop you have already seen for walking through arrays. They all follow the same idea: repeat a block of code while a condition stays true. The skill is choosing the right one and making sure the loop starts correctly, changes something every time, and stops at the right moment.\n\nThis module also introduces algorithm design. An algorithm is a precise, step-by-step method for solving a problem. You will learn to write it first in plain-language pseudocode, refine it into smaller steps, and only then translate it into Java. This is exactly how experienced developers approach coding interview problems.',
  objectives: [
    'Write while, do-while and for loops and choose the right one for a task.',
    'Use loop patterns: counting, summing, finding the maximum, searching and digit processing.',
    'Control loops with break, continue and labelled break.',
    'Write nested loops to print patterns and process tables.',
    'Recognize and fix infinite loops and off-by-one errors.',
    'Design algorithms with pseudocode and step-wise refinement before coding.'
  ],
  terms: [
    ['Loop', 'A statement that repeats a block of code while a condition is true.'],
    ['Iteration', 'One execution of the loop body.'],
    ['Loop control variable', 'The variable, often i, whose value decides when the loop stops.'],
    ['Accumulator', 'A variable that collects a running total or result across iterations, such as sum.'],
    ['Sentinel value', 'A special input value, such as -1 or "quit", that signals the end of input.'],
    ['Infinite loop', 'A loop whose condition never becomes false, so it never ends by itself.'],
    ['Off-by-one error', 'A loop that runs one time too many or too few, often from < versus <=.'],
    ['break', 'Leaves the innermost loop (or switch) immediately.'],
    ['continue', 'Skips the rest of the current iteration and starts the next one.'],
    ['Nested loop', 'A loop inside another loop; the inner loop runs fully for each outer iteration.'],
    ['Algorithm', 'A finite, precise sequence of steps that solves a problem.'],
    ['Pseudocode', 'An informal, language-independent description of an algorithm in plain words.']
  ],
  diagramTitle: 'Anatomy of a for loop',
  ascii: '   for ( int i = 1 ;  i <= 5 ;  i++ ) {  body  }\n          ---------   -------   ----\n            (1)        (2)       (4)\n\n   (1) initialize once:      i = 1\n   (2) test condition  ----> false? --> leave the loop\n          | true\n   (3) run the body\n          |\n   (4) update:  i++  ------> back to (2)\n\n   i: 1 -> 2 -> 3 -> 4 -> 5 -> 6 (test fails, loop ends)\n   The body ran 5 times.',
  diagramExplain: 'A for loop initializes its variable once, then repeats test, body, update. The condition is checked before every iteration, including the first. When it is false the loop ends and the program continues after it.',
  sections: [
    {
      h: '1. Why loops, and the while loop',
      t: 'Imagine printing the numbers 1 to 100. Writing 100 println statements would work, but it is tedious and impossible to change. A loop says it once: start at 1, and while the number is at most 100, print it and add 1. The computer does the repeating for you.\n\nThe while loop is the most basic loop: while (condition) { body }. Java checks the condition; if it is true, it runs the body, then checks again, and so on. When the condition becomes false, the loop ends and the program continues after the closing brace. If the condition is false at the very start, the body never runs at all.\n\nEvery correct loop has three parts. It initializes the variables it depends on before the loop starts. It tests a condition that controls repetition. And it changes something inside the body so that the condition eventually becomes false. Forget the third part and you get an infinite loop, which keeps running until you stop the program with Ctrl+C.\n\nwhile is the natural choice when you do not know in advance how many times to repeat, for example “keep doubling the money until it reaches one lakh” or “keep reading until the user types quit”. The example answers a classic question: how many years does an investment take to double at 8% interest?',
      code: 'public class Doubling {\n    public static void main(String[] args) {\n        double amount = 10_000;\n        int years = 0;\n        while (amount < 20_000) {          // test before every iteration\n            amount = amount * 1.08;         // change something: grow by 8%\n            years++;\n        }\n        System.out.printf("Doubled after %d years: Rs %.2f%n", years, amount);\n        int n = 1;\n        while (n <= 5) {\n            System.out.print(n + " ");\n            n++;\n        }\n        System.out.println();\n    }\n}',
      out: 'Doubled after 10 years: Rs 21589.25\n1 2 3 4 5'
    },
    {
      h: '2. The do-while loop',
      t: 'A do-while loop puts the test at the end: do { body } while (condition);. The body always runs at least once, and the condition is checked after each iteration. Notice the semicolon after the closing parenthesis; it is required, and forgetting it is a common compile error.\n\nThis makes do-while perfect for menus and input validation, where you must show something or ask a question before you can decide whether to repeat. “Show the menu, read a choice, and repeat while the choice is not Exit.” or “Ask for a PIN, and repeat while it is not 4 digits.” In both cases the first iteration must happen no matter what.\n\nThe difference from while matters only when the condition is false at the start. while (false) { ... } runs zero times; do { ... } while (false); runs exactly once. Interview questions often test this difference.\n\nThe example simulates rolling a die until a six appears. Because we must roll at least once before we can check, do-while fits naturally. We use a fixed sequence of rolls instead of random numbers so the output is predictable.',
      code: 'public class DoWhile {\n    public static void main(String[] args) {\n        int[] rolls = {3, 5, 1, 6, 2};\n        int i = 0;\n        int roll;\n        do {\n            roll = rolls[i];\n            System.out.println("Rolled " + roll);\n            i++;\n        } while (roll != 6);\n        System.out.println("Got a six after " + i + " rolls");\n        int x = 100;\n        do {\n            System.out.println("do-while runs once even though x > 10");\n        } while (x < 10);\n    }\n}',
      out: 'Rolled 3\nRolled 5\nRolled 1\nRolled 6\nGot a six after 4 rolls\ndo-while runs once even though x > 10'
    },
    {
      h: '3. The for loop',
      t: 'Counting loops are so common that Java gives them a compact form: for (initialization; condition; update) { body }. All three loop parts sit on one line, so you can see at a glance where the loop starts, when it stops and how it moves. for (int i = 1; i <= 10; i++) runs the body ten times with i equal to 1, 2, ... 10.\n\nThe variable declared in the initialization exists only inside the loop. After the loop, i is gone, which keeps the rest of the method clean. You can count down (for (int i = 10; i >= 1; i--)), count in steps (i += 2 for odd or even numbers), or even use two variables (for (int i = 0, j = 9; i < j; i++, j--)) to walk from both ends of something toward the middle.\n\nUse for when you know how many times to repeat or are walking through a range, and while when repetition depends on something you cannot count in advance. Any for loop can be rewritten as a while loop and the other way round; the choice is about readability.\n\nThe classic off-by-one error lives in the condition. To run n times starting from 0, write i < n; starting from 1, write i <= n. Mixing them (i = 0 with i <= n) runs n + 1 times. When in doubt, trace the first and last iterations by hand.',
      code: 'public class ForLoops {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 5; i++) {\n            System.out.print(i * i + " ");       // squares\n        }\n        System.out.println();\n        for (int i = 10; i >= 0; i -= 2) {\n            System.out.print(i + " ");           // countdown in steps of 2\n        }\n        System.out.println();\n        int n = 7;\n        for (int i = 1; i <= 10; i++) {\n            if (i <= 3 || i == 10) System.out.printf("%d x %2d = %2d%n", n, i, n * i);\n        }\n        String word = "level";\n        boolean palindrome = true;\n        for (int i = 0, j = word.length() - 1; i < j; i++, j--) {\n            if (word.charAt(i) != word.charAt(j)) palindrome = false;\n        }\n        System.out.println(word + " palindrome: " + palindrome);\n    }\n}',
      out: '1 4 9 16 25\n10 8 6 4 2 0\n7 x  1 =  7\n7 x  2 = 14\n7 x  3 = 21\n7 x 10 = 70\nlevel palindrome: true'
    },
    {
      h: '4. Loop patterns: count, sum, max, search',
      t: 'Most loops you will ever write follow a handful of patterns. Learn them once and you can solve a huge range of problems. The accumulator pattern keeps a running total: start sum at 0 before the loop, add to it inside, use it after. The counter pattern starts count at 0 and adds 1 whenever an item matches a condition.\n\nThe maximum pattern keeps the best value seen so far. Start with the first item (not with 0, which fails when all values are negative), then compare each later item and replace the maximum when you find a bigger one. The minimum works the same way with <. The search pattern walks through items until it finds what it wants, records the position, and usually stops early with break.\n\nThe digit pattern processes a number one digit at a time: while (n > 0) { int digit = n % 10; ...; n = n / 10; }. It is used to sum digits, reverse a number, check Armstrong and palindrome numbers, and count digits. It is one of the most frequently asked loop patterns in placement tests.\n\nThe example applies all of these to a week of daily sales. Read it slowly and identify which variable is the accumulator, which is the counter and which holds the maximum.',
      code: 'public class Patterns {\n    public static void main(String[] args) {\n        int[] sales = {1200, 950, 1800, 400, 2200, 1300, 700};\n        int sum = 0, goodDays = 0;\n        int max = sales[0], maxDay = 0;\n        int firstBelow500 = -1;\n        for (int d = 0; d < sales.length; d++) {\n            sum += sales[d];                         // accumulator\n            if (sales[d] >= 1000) goodDays++;        // counter\n            if (sales[d] > max) {                    // maximum\n                max = sales[d];\n                maxDay = d;\n            }\n            if (firstBelow500 == -1 && sales[d] < 500) firstBelow500 = d;   // search\n        }\n        System.out.println("Total " + sum + ", average " + sum / sales.length);\n        System.out.println("Days with 1000+: " + goodDays);\n        System.out.println("Best day " + (maxDay + 1) + " with " + max);\n        System.out.println("First weak day: " + (firstBelow500 + 1));\n        int n = 4096, digitSum = 0, reversed = 0;\n        while (n > 0) {\n            int digit = n % 10;\n            digitSum += digit;\n            reversed = reversed * 10 + digit;\n            n /= 10;\n        }\n        System.out.println("Digit sum " + digitSum + ", reversed " + reversed);\n    }\n}',
      out: 'Total 8550, average 1221\nDays with 1000+: 4\nBest day 5 with 2200\nFirst weak day: 4\nDigit sum 19, reversed 6904'
    },
    {
      h: '5. break, continue and labelled break',
      t: 'Sometimes you need to leave a loop early or skip one item. break exits the innermost loop immediately; execution continues after the loop. It is ideal for searching: once you have found what you want, there is no reason to keep looking. continue skips the rest of the current iteration and jumps straight to the next one; in a for loop, the update part still runs.\n\nUse continue to skip items you are not interested in, such as blank lines in a file or negative readings from a sensor, without wrapping the whole body in an if. Use them sparingly: a loop with many breaks and continues is hard to follow. If you need more than one or two, consider restructuring the condition.\n\nWith nested loops, break leaves only the inner loop. To leave both at once, put a label before the outer loop and break with that label: outer: for (...) { for (...) { if (found) break outer; } }. Labelled breaks are rare in everyday code, but they are the cleanest way to stop a search through a two-dimensional grid.\n\nA very common use of break is checking whether a number is prime: try dividing by every number from 2 up to its square root, and stop as soon as one divides evenly.',
      code: 'public class BreakContinue {\n    public static void main(String[] args) {\n        int n = 91;\n        boolean prime = n > 1;\n        for (int d = 2; d * d <= n; d++) {\n            if (n % d == 0) {\n                System.out.println(n + " = " + d + " x " + n / d);\n                prime = false;\n                break;                      // no need to check more\n            }\n        }\n        System.out.println(n + " is prime: " + prime);\n        for (int i = 1; i <= 10; i++) {\n            if (i % 3 == 0) continue;       // skip multiples of 3\n            System.out.print(i + " ");\n        }\n        System.out.println();\n        int[][] grid = {{4, 8, 1}, {7, 0, 3}, {5, 2, 9}};\n        outer:\n        for (int r = 0; r < grid.length; r++) {\n            for (int c = 0; c < grid[r].length; c++) {\n                if (grid[r][c] == 0) {\n                    System.out.println("Found 0 at row " + r + ", column " + c);\n                    break outer;            // leave both loops\n                }\n            }\n        }\n    }\n}',
      out: '91 = 7 x 13\n91 is prime: false\n1 2 4 5 7 8 10\nFound 0 at row 1, column 1'
    },
    {
      h: '6. Nested loops and patterns',
      t: 'A loop can contain another loop. For every single iteration of the outer loop, the inner loop runs completely from start to finish. If the outer loop runs 5 times and the inner loop runs 4 times, the inner body runs 5 × 4 = 20 times. This is how programs process rows and columns: tables, seating charts, game boards, pixels in an image.\n\nPattern-printing problems (triangles, pyramids, number patterns) are popular in placement tests because they check whether you can control nested loops precisely. The trick is to describe each row: “row r has r stars”, or “row r has (n - r) spaces followed by (2r - 1) stars”. The outer loop chooses the row; inner loops print what that row needs; a println at the end of the outer body moves to the next line.\n\nNested loops multiply work, which matters for performance. Two nested loops over 1,000 items each run a million times; three run a billion. You will analyze this formally in Module 13 with Big-O notation, but start noticing it now: if your program feels slow, look for nested loops.\n\nThe example prints a right triangle, a centred pyramid and a multiplication grid. Change n and watch every pattern adjust automatically.',
      code: 'public class NestedPatterns {\n    public static void main(String[] args) {\n        int n = 4;\n        for (int r = 1; r <= n; r++) {              // right triangle\n            for (int c = 1; c <= r; c++) System.out.print("*");\n            System.out.println();\n        }\n        for (int r = 1; r <= n; r++) {              // pyramid\n            System.out.print(" ".repeat(n - r));\n            for (int c = 1; c <= 2 * r - 1; c++) System.out.print("*");\n            System.out.println();\n        }\n        for (int r = 1; r <= 3; r++) {              // multiplication grid\n            for (int c = 1; c <= 4; c++) System.out.printf("%4d", r * c);\n            System.out.println();\n        }\n    }\n}',
      out: '*\n**\n***\n****\n   *\n  ***\n *****\n*******\n   1   2   3   4\n   2   4   6   8\n   3   6   9  12'
    },
    {
      h: '7. Infinite loops and reading input until done',
      t: 'A loop that never ends is called an infinite loop. Usually it is a bug: the update was forgotten (while (i < 10) without i++), the update moves the wrong way (i-- instead of i++), or the condition can never be false (while (x != 10) with x going 1, 3, 5, ... and skipping 10). If your program hangs, suspect a loop first and add a println inside it to watch the variables.\n\nSome infinite loops are intentional. Servers run while (true) { wait for a request; handle it; } for as long as they are switched on. Programs that read input often use while (true) together with break when a sentinel value appears, such as -1 or the word quit. The break is the only way out, so it must be reachable.\n\nWhen reading from a Scanner until the end of input, the standard pattern is while (in.hasNextInt()) { int x = in.nextInt(); ... }. hasNextInt returns false when the input ends or the next token is not a number, so the loop stops safely without an exception. The example reads numbers until the sentinel 0 and prints their total and average.\n\nA sample run where the user types 40, 25, 35 and 0 prints Count: 3, Total: 100, Average: 33.33.',
      code: 'import java.util.Scanner;\n\npublic class SumUntilZero {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int count = 0, total = 0;\n        while (true) {\n            System.out.print("Enter a number (0 to stop): ");\n            if (!in.hasNextInt()) break;     // end of input or not a number\n            int x = in.nextInt();\n            if (x == 0) break;               // sentinel value\n            total += x;\n            count++;\n        }\n        System.out.println();\n        System.out.println("Count: " + count + ", Total: " + total);\n        if (count > 0) System.out.printf("Average: %.2f%n", (double) total / count);\n        in.close();\n    }\n}'
    },
    {
      h: '8. Designing algorithms: pseudocode and refinement',
      t: 'Good programmers rarely start by typing Java. They first understand the problem, work a small example by hand, and write the steps in plain language, called pseudocode. Pseudocode ignores syntax so you can concentrate on logic. For example, to find the second largest number: “set largest and second to the smallest possible value; for each number, if it is bigger than largest, move largest to second and store the number as largest; otherwise if it is bigger than second and not equal to largest, store it as second.”\n\nNext, refine each step until it is obviously translatable into Java. This is called step-wise refinement or top-down design. “Read the marks” becomes “create a Scanner; read the count n; loop n times reading an int”. Each refined line now maps to one or two Java statements.\n\nThen trace the algorithm with a small example on paper, writing down the value of every variable after each iteration. Tracing finds most logic errors before you run anything. Finally, translate to Java, test with normal cases, boundary cases (an empty list, one item, all items equal) and unusual cases, and compare the output with your hand-worked answers.\n\nThis process feels slow at first, but in interviews it is exactly what interviewers want to see: you explain the approach, write it, trace it, and test it. The example implements the second-largest algorithm designed above.',
      code: 'public class SecondLargest {\n    public static void main(String[] args) {\n        int[] nums = {12, 45, 7, 45, 31, 9};\n        int largest = Integer.MIN_VALUE;\n        int second = Integer.MIN_VALUE;\n        for (int x : nums) {\n            if (x > largest) {\n                second = largest;\n                largest = x;\n            } else if (x > second && x != largest) {\n                second = x;\n            }\n        }\n        System.out.println("Largest: " + largest + ", second: " + second);\n    }\n}',
      out: 'Largest: 45, second: 31'
    }
  ],
  lab: {
    title: 'Hands-on Lab 05: number tools you will reuse',
    steps: [
      ['Write a loop that prints all prime numbers from 2 to 50 on one line.', 'for (int n = 2; n <= 50; n++) {\n    boolean prime = true;\n    for (int d = 2; d * d <= n; d++) {\n        if (n % d == 0) { prime = false; break; }\n    }\n    if (prime) System.out.print(n + " ");\n}', 'Expected: 2 3 5 7 11 13 17 19 23 29 31 37 41 43 47. Checking up to the square root is enough because factors come in pairs.'],
      ['Print the first 10 Fibonacci numbers.', 'int a = 0, b = 1;\nfor (int i = 1; i <= 10; i++) {\n    System.out.print(a + " ");\n    int next = a + b;\n    a = b;\n    b = next;\n}', 'Expected: 0 1 1 2 3 5 8 13 21 34. Each number is the sum of the previous two; a temporary variable stops you losing a value.'],
      ['Find the GCD of two numbers with Euclid’s algorithm.', 'int x = 84, y = 36;\nwhile (y != 0) {\n    int r = x % y;\n    x = y;\n    y = r;\n}\nSystem.out.println("GCD = " + x);', 'Expected GCD = 12. The algorithm replaces (x, y) with (y, x % y) until y is 0; one of the oldest algorithms still in daily use.'],
      ['Check whether 153 is an Armstrong number (sum of cubes of its digits equals the number).', 'int n = 153, sum = 0, t = n;\nwhile (t > 0) {\n    int d = t % 10;\n    sum += d * d * d;\n    t /= 10;\n}\nSystem.out.println(n + (sum == n ? " is" : " is not") + " an Armstrong number");', '1³ + 5³ + 3³ = 1 + 125 + 27 = 153. Work on a copy (t) so the original n is still available for the comparison.'],
      ['Introduce an infinite loop on purpose (remove t /= 10), run it, and stop it with Ctrl+C.', 'while (t > 0) {\n    int d = t % 10;\n    sum += d * d * d;\n}', 'Without the update, t never changes, so the condition is always true. Put the update back.']
    ]
  },
  examples: [
    {
      title: 'Number guessing with a fixed secret',
      code: 'public class Guess {\n    public static void main(String[] args) {\n        int secret = 37;\n        int[] guesses = {50, 25, 37, 40};\n        int attempts = 0;\n        for (int g : guesses) {\n            attempts++;\n            if (g == secret) {\n                System.out.println(g + ": correct in " + attempts + " attempts");\n                break;\n            }\n            System.out.println(g + (g < secret ? ": too low" : ": too high"));\n        }\n    }\n}',
      out: '50: too high\n25: too low\n37: correct in 3 attempts',
      explanation: 'Each guess is compared with the secret. break stops the loop at the correct guess, so 40 is never tried. In a real game the guesses come from Scanner and the secret from Math.random().'
    },
    {
      title: 'Floyd’s triangle and a number pyramid',
      code: 'public class Floyd {\n    public static void main(String[] args) {\n        int k = 1;\n        for (int r = 1; r <= 4; r++) {\n            for (int c = 1; c <= r; c++) {\n                System.out.printf("%3d", k++);\n            }\n            System.out.println();\n        }\n        for (int r = 1; r <= 4; r++) {\n            System.out.print("  ".repeat(4 - r));\n            for (int c = 1; c <= r; c++) System.out.print(c + " ");\n            for (int c = r - 1; c >= 1; c--) System.out.print(c + " ");\n            System.out.println();\n        }\n    }\n}',
      out: '  1\n  2  3\n  4  5  6\n  7  8  9 10\n      1\n    1 2 1\n  1 2 3 2 1\n1 2 3 4 3 2 1',
      explanation: 'Floyd’s triangle keeps one counter k that continues across rows. The pyramid prints leading spaces, then counts up to r, then back down to 1. Describing each row in words first makes nested-loop patterns easy.'
    }
  ],
  best: [
    'Make sure every loop initializes, tests and updates its control variable.',
    'Use for for counting, while for unknown repetition, do-while when the body must run once.',
    'Start a maximum or minimum with the first element, not with 0.',
    'Trace the first and last iteration by hand to catch off-by-one errors.',
    'Use break to stop a search early; keep breaks and continues few and obvious.',
    'Write pseudocode and a hand trace before coding a new algorithm.'
  ],
  mistakes: [
    'Forgetting the update, creating an infinite loop.',
    'Using i <= n when the loop should run n times starting from 0.',
    'Putting a semicolon after the loop header: for (...); { } runs the body once.',
    'Declaring the accumulator inside the loop, so it resets every iteration.',
    'Forgetting the semicolon after while (...) in a do-while.',
    'Modifying the original number in a digit loop when you still need it later.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Print the sum and average of numbers from 1 to n, and the sum of only the even ones.\n2. Print the factorial of numbers from 1 to 10 (use long).\n3. Check whether a number is a palindrome, a perfect number and an Armstrong number.\n4. Print all prime numbers between two numbers read from the keyboard.\n5. Print these patterns for n = 5: an inverted triangle of stars, a hollow square, and a diamond.\n6. Read numbers until -1 and print the largest, the smallest and how many were even.'
  },
  mini: {
    title: 'Mini project: number-guessing game',
    objective: 'Build a complete guessing game with attempts, hints and replay.',
    requirements: [
      'Pick a secret between 1 and 100 with (int) (Math.random() * 100) + 1.',
      'Loop reading guesses with Scanner; print too high / too low; limit to 7 attempts.',
      'Reject inputs outside 1–100 without counting them as attempts.',
      'At the end ask "Play again? (y/n)" with a do-while and keep the best score.'
    ],
    deliverable: 'GuessGame.java and a short README with a sample game.'
  },
  takeaways: [
    'while tests first, do-while runs at least once, for puts init-test-update on one line.',
    'Core patterns: accumulator, counter, max/min, search and digit processing.',
    'break leaves a loop; continue skips to the next iteration; labels break outer loops.',
    'Nested loops multiply work: inner runs fully for each outer iteration.',
    'Design first: pseudocode, refinement, hand trace, then Java and tests.'
  ],
  quickRef: [
    'while (cond) { ... update; }',
    'do { ... } while (cond);',
    'for (int i = 0; i < n; i++) { }  · for (int x : array) { }',
    'digit loop: while (n > 0) { d = n % 10; n /= 10; }',
    'break · continue · outer: for (...) { break outer; }'
  ],
  refs: [
    ['The while and do-while statements', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/while.html'],
    ['The for statement', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/for.html'],
    ['Branching statements: break, continue', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/branch.html'],
    ['Control flow statements (dev.java)', 'https://dev.java/learn/language-basics/controlling-flow/'],
    ['Euclidean algorithm (Khan Academy)', 'https://www.khanacademy.org/computing/computer-science/cryptography/modarithmetic/a/the-euclidean-algorithm']
  ],
  quiz: [
    ['How many times does for (int i = 0; i <= 5; i++) run its body?', ['5', '6', '4', 'Infinite'], 1, 'i takes the values 0, 1, 2, 3, 4 and 5.'],
    ['Which loop always runs its body at least once?', ['while', 'for', 'do-while', 'enhanced for'], 2, 'do-while checks its condition after the body.'],
    ['What does continue do inside a for loop?', ['Ends the loop', 'Skips the rest of this iteration and moves to the update and next test', 'Restarts the loop from the beginning', 'Exits the method'], 1, 'continue jumps to the next iteration; the update still runs.'],
    ['An outer loop runs 4 times and an inner loop 6 times. How many times does the inner body run?', ['10', '24', '6', '4'], 1, 'The inner loop runs completely for each outer iteration: 4 × 6 = 24.'],
    ['Why should a maximum search start with the first element instead of 0?', ['It is faster', 'All values might be negative, and 0 would wrongly win', 'Java requires it', 'Arrays start at 1'], 1, 'Starting with 0 fails for arrays like {-5, -2, -9}.']
  ],

  skills: ['Write and choose loops', 'Apply loop patterns', 'Print patterns with nested loops', 'Design and trace algorithms'],
  prereq: ['Module 04: conditions and if-else'],
  analogy: 'A loop is like a teacher taking attendance: start at roll number 1 (initialize), check whether there are students left (test), call the name and mark it (body), move to the next number (update). Forget to move to the next number and you would call the same student forever.',
  why: 'Loops turn a program that handles one item into one that handles millions. Pattern, prime, Fibonacci, digit and search problems are staples of coding rounds, and the design habit of pseudocode plus tracing is what interviewers watch for.',
  workflow: {
    title: 'From problem to working loop',
    nodes: [
      ['understand', 'Understand', 'Work an example by hand', 'Problem statement', 'Expected answer', 'Solve a small case on paper first, such as the digit sum of 4096 = 19.'],
      ['pseudo', 'Pseudocode', 'Write the steps in words', 'Hand solution', 'Plain-language algorithm', 'Describe what repeats, what changes and when to stop.'],
      ['parts', 'Loop parts', 'Init, test, update', 'Algorithm', 'Loop header', 'Decide the start value, the stopping condition and how the variable changes.'],
      ['body', 'Body', 'Pattern inside the loop', 'Each item', 'Accumulated result', 'Apply the right pattern: accumulator, counter, max, search or digit.'],
      ['trace', 'Trace', 'Check iterations by hand', 'Code', 'Verified logic', 'Write variable values after each iteration for the first, second and last pass.'],
      ['test', 'Test edges', 'Empty, one item, boundaries', 'Program', 'Correct program', 'Run with tricky inputs: 0, 1, negative numbers, repeated values.']
    ],
    explanation: 'Understand the problem, write pseudocode, choose the three loop parts, apply a pattern in the body, trace it and test the edges. This sequence prevents infinite loops and off-by-one errors.'
  },
  caseStudy: {
    title: 'The report that took all night',
    problem: 'A college’s attendance report for 5,000 students took hours to generate.',
    data: 'For each student, the program looped over all 5,000 students again to find their class rank: about 25 million comparisons, each reading from a slow source.',
    steps: ['A developer timed each part of the program and found the nested loop.', 'They sorted the students once and assigned ranks in a single pass.', 'Data was read into memory once instead of inside the inner loop.', 'They added a timer print to spot slow parts in future.'],
    result: 'The report ran in under two seconds instead of hours.',
    limitations: 'Exact speed-ups depend on data and hardware; the pattern of removing unneeded nested loops is general. Module 13 explains Big-O.'
  },
  exercises: [
    { title: 'Count the iterations', objective: 'Trace a loop.', problem: 'How many lines does this print? for (int i = 3; i < 20; i += 4) System.out.println(i);', answer: 5, verify: 'public class Main { public static void main(String[] a) { int c = 0; for (int i = 3; i < 20; i += 4) c++; System.out.println(c); } }', hints: ['List the values of i.'], solution: ['i = 3, 7, 11, 15, 19 → 5 values.', 'i = 23 fails the test.'], explanation: 'Listing values is the quickest way to count iterations.' },
    { title: 'Digit sum', objective: 'Use the digit pattern.', problem: 'What is the sum of the digits of 98765 computed with the % 10 and / 10 loop?', answer: 35, verify: 'public class Main { public static void main(String[] a) { int n = 98765, s = 0; while (n > 0) { s += n % 10; n /= 10; } System.out.println(s); } }', hints: ['9 + 8 + 7 + 6 + 5.'], solution: ['The loop takes 5, 6, 7, 8, 9 in turn.', 'Their sum is 35.'], explanation: 'The same loop reverses numbers and counts digits.' },
    { title: 'Output with continue', type: 'Short answer', objective: 'Understand continue.', problem: 'What does this print (all on one line)? for (int i = 1; i <= 6; i++) { if (i % 2 == 0) continue; System.out.print(i); }', accept: ['135'], verify: 'public class Main { public static void main(String[] a) { for (int i = 1; i <= 6; i++) { if (i % 2 == 0) continue; System.out.print(i); } } }', hints: ['Even numbers are skipped.'], solution: ['Only 1, 3 and 5 are printed.'], explanation: 'continue skips the print for even i.' },
    { title: 'Nested loop count', objective: 'Reason about nested loops.', problem: 'How many stars does this print? for (int r = 1; r <= 5; r++) for (int c = 1; c <= r; c++) System.out.print("*");', answer: 15, verify: 'public class Main { public static void main(String[] a) { int k = 0; for (int r = 1; r <= 5; r++) for (int c = 1; c <= r; c++) k++; System.out.println(k); } }', hints: ['Row r prints r stars.', '1 + 2 + 3 + 4 + 5.'], solution: ['The total is 15.'], explanation: 'This triangular count n(n+1)/2 appears often in complexity analysis.' },
    { title: 'Which loop?', objective: 'Choose the right loop.', problem: 'A menu must be shown at least once and repeated until the user chooses Exit. Which loop fits best?', options: ['for', 'while', 'do-while', 'enhanced for'], answer: 2, hints: ['The body must run before the test is useful.'], solution: ['do-while runs the body first, then checks the choice.'], explanation: 'Menus and input validation are classic do-while uses.' }
  ],
  checks: [
    ['What is wrong with: int i = 0; while (i < 5) { System.out.println(i); }', ['Nothing', 'i is never updated, so the loop never ends', 'while needs a semicolon', 'i must start at 1'], 1, 'Without i++, the condition stays true forever.'],
    ['After for (int i = 0; i < 3; i++) { } can you print i on the next line?', ['Yes, it prints 3', 'No, i exists only inside the loop', 'Yes, it prints 2', 'Only with var'], 1, 'Variables declared in the for header are scoped to the loop.'],
    ['Which statement leaves both loops at once in a nested loop?', ['break', 'continue', 'break with a label on the outer loop', 'return false'], 2, 'A labelled break exits the labelled loop (return would leave the whole method).']
  ],
  cheat: ['init · test · update', 'sum += x · count++ · if (x > max) max = x', 'while (n > 0) { n % 10; n /= 10; }', 'break · continue · label: break label'],
  next: 'Module 06 organizes code into methods: parameters, return values, overloading, scope and documentation.'
};
