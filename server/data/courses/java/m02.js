export default {
  n: 2,
  title: 'Variables, Data Types and Operators',
  description: 'Variables and memory, the eight primitive types, literals, constants and var, arithmetic and the integer-division trap, the remainder operator, increment and compound assignment, comparison and logical operators, operator precedence, type conversion and casting, and the Math class.',
  intro: 'Programs work with data: marks, prices, names, temperatures, account balances. Before a program can use a value, it needs a place in memory to keep it. In Java that place is a variable, and every variable has a type that says what kind of value it can hold.\n\nJava is a statically typed language. You declare the type of every variable before using it, and the compiler checks that you never put the wrong kind of value into it. This feels strict at first, but it catches a large class of mistakes before your program runs, which is one reason Java is trusted for banking and large business systems.\n\nIn this module you will learn the eight primitive types, how to write values in code, how Java does arithmetic (including the integer-division trap that catches almost every beginner), how to compare values and combine conditions, and how to convert between types safely. By the end you will be able to write programs that calculate real results, such as a bill with GST or a student’s percentage.',
  objectives: [
    'Declare, initialize and update variables of the right type.',
    'Choose between the eight primitive types and use literals correctly.',
    'Use arithmetic, remainder, increment and compound assignment operators.',
    'Predict results of integer division and mixed-type expressions.',
    'Write comparison and logical expressions, and apply operator precedence.',
    'Convert between types with widening and explicit casting, and use Math methods.'
  ],
  terms: [
    ['Variable', 'A named location in memory that stores a value which can change while the program runs.'],
    ['Declaration', 'A statement that introduces a variable and its type, for example int age;'],
    ['Initialization', 'Giving a variable its first value, for example int age = 19;'],
    ['Primitive type', 'One of Java’s eight built-in value types: byte, short, int, long, float, double, char, boolean.'],
    ['Literal', 'A value written directly in code, such as 42, 3.14, \'A\', true or "hello".'],
    ['Constant', 'A variable declared final whose value cannot change after it is set.'],
    ['Expression', 'Any combination of values, variables and operators that produces a value, such as price * qty.'],
    ['Operator precedence', 'The rules that decide which operator is applied first, for example * before +.'],
    ['Widening conversion', 'Automatic, safe conversion to a larger type, such as int to double.'],
    ['Casting', 'Explicit conversion written as (type) value, needed when information might be lost.'],
    ['Overflow', 'When a result is too big for its type and wraps around to a wrong value.'],
    ['Reference type', 'A type such as String or an array whose variables hold a reference to an object, not the value itself.']
  ],
  diagramTitle: 'Variables are labelled boxes in memory',
  ascii: '  int marks = 87;        double price = 499.50;      boolean passed = true;\n  +--------+              +----------+                +-------+\n  |   87   | marks        |  499.5   | price          | true  | passed\n  +--------+              +----------+                +-------+\n   4 bytes                  8 bytes                     1 bit of information\n\n  String name = "Asha";   (reference type)\n  +--------+          +---------------+\n  |  ref --|--------> | "Asha" object |\n  +--------+          +---------------+\n\n  Widening (automatic):  byte -> short -> int -> long -> float -> double\n  Narrowing needs a cast: int x = (int) 9.99;   // x is 9',
  diagramExplain: 'A primitive variable holds its value directly in its box. A reference variable such as a String holds an arrow (a reference) to an object stored elsewhere in memory. Converting to a wider type happens automatically; converting to a narrower type needs an explicit cast and may lose information.',
  sections: [
    {
      h: '1. Variables: named boxes in memory',
      t: 'A variable is a named box in the computer’s memory. You give the box a name, decide what type of value it can hold, and then put a value in it. Later you can read the value or replace it with a new one. In Java you must declare a variable before using it: int marks; declares a box called marks that holds whole numbers.\n\nThe = sign is the assignment operator. It does not mean “equals” as in mathematics; it means “store the value on the right into the variable on the left”. So marks = marks + 5; is perfectly sensible: take the current value of marks, add 5, and store the result back into marks. Read = aloud as “becomes”: marks becomes marks plus five.\n\nYou can declare and initialize in one line: int marks = 87;. You can also declare several variables of the same type together, such as int a = 1, b = 2, c = 3;, but one variable per line is easier to read. Java will not let you read a local variable that has not been given a value; the compiler reports variable might not have been initialized.\n\nVariable names must start with a letter, underscore or dollar sign, cannot contain spaces, and cannot be Java keywords such as class or int. By convention they use camelCase: totalMarks, studentCount, isPassed. Choose names that explain the meaning of the value, not its type.',
      code: 'public class Variables {\n    public static void main(String[] args) {\n        int marks = 87;              // declare and initialize\n        System.out.println("Marks: " + marks);\n        marks = marks + 5;           // marks becomes 92\n        System.out.println("After grace marks: " + marks);\n        String name = "Asha";\n        double percentage = marks / 100.0 * 100;\n        System.out.println(name + " scored " + percentage + "%");\n    }\n}',
      out: 'Marks: 87\nAfter grace marks: 92\nAsha scored 92.0%'
    },
    {
      h: '2. The eight primitive types',
      t: 'Java has exactly eight primitive types. Four store whole numbers (byte, short, int, long), two store decimal numbers (float, double), one stores a single character (char), and one stores true or false (boolean). Each has a fixed size, which is the same on every computer. This is part of Java’s portability: an int is always 32 bits, on a phone or a supercomputer.\n\nIn practice you will use four of them most of the time. Use int for counts, ages, marks and loop counters. Use long when numbers can exceed about 2.1 billion, such as phone numbers stored as numbers, file sizes or timestamps in milliseconds; long literals end with L, as in 9876543210L. Use double for decimals such as prices, percentages and measurements. Use boolean for yes/no facts such as isLoggedIn or hasPassed.\n\nchar holds one Unicode character in single quotes: \'A\', \'7\', \'₹\'. Do not confuse it with String, which holds text of any length in double quotes. Internally a char is a number (its Unicode code), so \'A\' + 1 equals 66, the code of \'B\'. float is a less precise decimal type used mainly for graphics and memory-heavy data; its literals end with f, as in 3.5f.\n\nEvery type has a range. If a result goes beyond the range, it overflows silently and wraps around. For example, Integer.MAX_VALUE + 1 becomes a large negative number. Banks and payment apps avoid this by using long or the BigDecimal class, which you will meet later.',
      table: [
        ['Type', 'Size', 'Range / values', 'Example'],
        ['byte', '8 bits', '-128 to 127', 'byte level = 5;'],
        ['short', '16 bits', '-32,768 to 32,767', 'short year = 2026;'],
        ['int', '32 bits', 'about ±2.1 billion', 'int marks = 87;'],
        ['long', '64 bits', 'about ±9.2 × 10^18', 'long views = 9876543210L;'],
        ['float', '32 bits', '~7 significant digits', 'float ratio = 0.75f;'],
        ['double', '64 bits', '~15 significant digits', 'double price = 499.50;'],
        ['char', '16 bits', 'One Unicode character', 'char grade = \'A\';'],
        ['boolean', '1 bit of information', 'true or false', 'boolean passed = true;']
      ]
    },
    {
      h: '3. Literals, constants, var and String',
      t: 'A literal is a value written directly in the code. Whole-number literals such as 100 are int by default, and decimal literals such as 2.5 are double by default. For readability you can put underscores in large numbers: 1_00_000 and 100_000 are both the number one hundred thousand. You can also write numbers in hexadecimal (0xFF) or binary (0b1010), which you will see in low-level code.\n\nA constant is a variable that must never change, such as the GST rate or the number of days in a week. Declare it with the keyword final and name it in UPPER_SNAKE_CASE: final double GST_RATE = 0.18;. If any later line tries to assign a new value, the compiler reports an error. Constants make code safer and easier to update, because the value is written in exactly one place.\n\nSince Java 10, local variables can use var instead of a type name when the type is obvious from the value: var count = 10; makes count an int, and var city = "Pune"; makes city a String. The type is still fixed at compile time, so var is not like a Python variable that can change type. Use var when it makes code shorter without hiding meaning.\n\nString is not a primitive type; it is a class, so String starts with a capital S. Strings are written in double quotes and joined with +. When you add a String and a number, Java converts the number to text: "Total: " + 50 gives "Total: 50". Module 03 covers Strings in depth.',
      code: 'public class Constants {\n    public static void main(String[] args) {\n        final double GST_RATE = 0.18;\n        int price = 1_000;               // underscores improve readability\n        var quantity = 3;                // var infers int\n        double subtotal = price * quantity;\n        double gst = subtotal * GST_RATE;\n        System.out.println("Subtotal: " + subtotal);\n        System.out.println("GST: " + gst);\n        System.out.println("Total: " + (subtotal + gst));\n        char rupee = \'₹\';\n        System.out.println("Pay " + rupee + (subtotal + gst));\n    }\n}',
      out: 'Subtotal: 3000.0\nGST: 540.0\nTotal: 3540.0\nPay ₹3540.0'
    },
    {
      h: '4. Arithmetic and the integer-division trap',
      t: 'Java’s arithmetic operators are + (add), - (subtract), * (multiply), / (divide) and % (remainder). They work as you expect, with one big exception that surprises almost every beginner: when both operands of / are integers, Java does integer division and throws away the fractional part. 7 / 2 is 3, not 3.5, and 2 / 3 is 0.\n\nThis is not a bug; it is how integer types work. But it causes real logic errors. Imagine calculating an average: int total = 245; int count = 3; double avg = total / count; gives 81.0, not 81.666..., because total / count is computed as an int (81) first and only then stored in a double. The fix is to make at least one operand a double: total / (double) count or total / 3.0.\n\nThe remainder operator % gives what is left after integer division. 17 % 5 is 2 because 17 = 3 × 5 + 2. It is surprisingly useful: n % 2 == 0 tests whether n is even, n % 10 gives the last digit of n, and minutes % 60 gives the minutes left after taking out whole hours.\n\nDividing an integer by zero throws ArithmeticException, as you saw in Module 01. Dividing a double by zero does not crash: 5.0 / 0 gives Infinity and 0.0 / 0 gives NaN (Not a Number). Both are usually signs of a bug, so check divisors before dividing.',
      code: 'public class Division {\n    public static void main(String[] args) {\n        System.out.println(7 / 2);          // int / int\n        System.out.println(7 / 2.0);        // one double operand\n        System.out.println(17 % 5);         // remainder\n        int total = 245, count = 3;\n        double wrong = total / count;\n        double right = (double) total / count;\n        System.out.println("Wrong average: " + wrong);\n        System.out.println("Right average: " + right);\n        int seconds = 3725;\n        System.out.println(seconds / 3600 + "h " + (seconds % 3600) / 60 + "m " + seconds % 60 + "s");\n    }\n}',
      out: '3\n3.5\n2\nWrong average: 81.0\nRight average: 81.66666666666667\n1h 2m 5s'
    },
    {
      h: '5. Increment, decrement and compound assignment',
      t: 'Programs constantly add 1 to counters, so Java has shortcuts. count++ adds 1 to count, and count-- subtracts 1. Compound assignment operators combine an operation with assignment: total += price means total = total + price; and similarly -=, *=, /= and %=. They are shorter and clearly show that a variable is being updated.\n\nThere is a subtle difference between count++ (postfix) and ++count (prefix) when they are used inside a bigger expression. Postfix uses the old value first and then increments; prefix increments first and then uses the new value. If x is 5, then int y = x++; makes y 5 and x 6, while int y = ++x; makes both 6. On a line by itself, x++; and ++x; do exactly the same thing.\n\nInterview questions love tricky combinations such as x = x++ + ++x;. Professional code avoids them because they are hard to read. Write the increment on its own line and your intent is obvious to everyone.\n\nCompound assignment also performs an automatic cast back to the variable’s type. int marks = 10; marks += 2.7; compiles and gives 12, whereas marks = marks + 2.7; does not compile, because marks + 2.7 is a double. This is a common placement test question.',
      code: 'public class Increment {\n    public static void main(String[] args) {\n        int x = 5;\n        int a = x++;      // a gets 5, then x becomes 6\n        int b = ++x;      // x becomes 7, then b gets 7\n        System.out.println("a=" + a + " b=" + b + " x=" + x);\n        int total = 100;\n        total += 50;      // 150\n        total -= 30;      // 120\n        total *= 2;       // 240\n        total /= 7;       // 34 (integer division)\n        total %= 10;      // 4\n        System.out.println("total=" + total);\n        int marks = 10;\n        marks += 2.7;     // implicit cast back to int\n        System.out.println("marks=" + marks);\n    }\n}',
      out: 'a=5 b=7 x=7\ntotal=4\nmarks=12'
    },
    {
      h: '6. Comparison and logical operators',
      t: 'Comparison operators compare two values and produce a boolean: == (equal to), != (not equal to), <, >, <= and >=. Notice the double == for comparison; a single = is assignment. Writing if (marks = 40) is a compile error in Java, which protects you from a classic C bug.\n\nLogical operators combine booleans. && (AND) is true only when both sides are true. || (OR) is true when at least one side is true. ! (NOT) flips true to false and false to true. For example, marks >= 40 && attendance >= 75 decides eligibility for a certificate, and day.equals("Sat") || day.equals("Sun") tests for a weekend.\n\n&& and || are short-circuit operators. If the left side of && is false, the right side is not evaluated at all, because the answer is already false. If the left side of || is true, the right side is skipped. This is useful for safety: count != 0 && total / count > 50 never divides by zero, because the division only runs when count is not zero.\n\nDo not use == to compare Strings. == checks whether two references point to the same object in memory, not whether the text is the same. Use a.equals(b), or a.equalsIgnoreCase(b) to ignore capital letters. Module 03 explains why.',
      table: [
        ['Operator', 'Meaning', 'Example (a = 7, b = 3)', 'Result'],
        ['==  !=', 'Equal, not equal', 'a == b', 'false'],
        ['<  >  <=  >=', 'Comparisons', 'a >= 7', 'true'],
        ['&&', 'AND (short-circuit)', 'a > 5 && b > 5', 'false'],
        ['||', 'OR (short-circuit)', 'a > 5 || b > 5', 'true'],
        ['!', 'NOT', '!(a > 5)', 'false']
      ]
    },
    {
      h: '7. Operator precedence',
      t: 'When an expression has several operators, Java applies them in a fixed order called precedence, just as in school mathematics. Multiplication, division and remainder come before addition and subtraction, so 2 + 3 * 4 is 14, not 20. Operators of the same level are applied left to right: 20 / 4 * 2 is (20 / 4) * 2 = 10.\n\nThe full order, from highest to lowest, for the operators you know so far is: postfix (x++), unary (++x, -x, !), multiplicative (* / %), additive (+ -), comparison (< > <= >=), equality (== !=), logical AND (&&), logical OR (||), and finally assignment (= += -=). So a + b > c && d is read as ((a + b) > c) && d.\n\nThe + operator has a String twist. It is evaluated left to right, and as soon as one side is a String, + means joining text. So "Sum: " + 2 + 3 gives "Sum: 23", while "Sum: " + (2 + 3) gives "Sum: 5", and 2 + 3 + " is the sum" gives "5 is the sum". This appears in nearly every Java aptitude test.\n\nThe golden rule: when in doubt, add parentheses. They cost nothing, make your intent obvious, and prevent bugs. Professional code reviewers often ask for parentheses even when precedence would give the right answer.',
      code: 'public class Precedence {\n    public static void main(String[] args) {\n        System.out.println(2 + 3 * 4);\n        System.out.println((2 + 3) * 4);\n        System.out.println(20 / 4 * 2);\n        System.out.println("Sum: " + 2 + 3);\n        System.out.println("Sum: " + (2 + 3));\n        System.out.println(2 + 3 + " is the sum");\n        int marks = 72, attendance = 80;\n        System.out.println(marks >= 40 && attendance >= 75);\n    }\n}',
      out: '14\n20\n10\nSum: 23\nSum: 5\n5 is the sum\ntrue'
    },
    {
      h: '8. Type conversion, casting and the Math class',
      t: 'Java converts automatically from a smaller type to a larger one, because no information is lost. This is called widening: byte → short → int → long → float → double. So double d = 25; stores 25.0. In mixed expressions, the smaller operand is promoted first: 5 + 2.5 is computed as 5.0 + 2.5 = 7.5.\n\nGoing the other way, from a larger type to a smaller one, is narrowing and may lose information, so Java insists on an explicit cast: int whole = (int) 9.99; gives 9. A cast to int truncates (cuts off) the decimal part; it does not round. To round to the nearest whole number, use Math.round(9.99), which returns 10 as a long.\n\nCasting char and int is common. (int) \'A\' gives 65, its Unicode code, and (char) 66 gives \'B\'. This is how simple ciphers and grade calculators move between letters and numbers.\n\nThe Math class contains ready-made functions. Math.sqrt(x) gives the square root, Math.pow(a, b) gives a to the power b, Math.abs(x) the absolute value, Math.max(a, b) and Math.min(a, b) the larger and smaller value, Math.ceil and Math.floor round up and down, and Math.random() gives a random double from 0.0 up to (but not including) 1.0. All of them work with doubles, so cast the result if you need an int.',
      code: 'public class Casting {\n    public static void main(String[] args) {\n        double d = 25;                  // widening int -> double\n        int whole = (int) 9.99;         // narrowing cast truncates\n        long rounded = Math.round(9.99);\n        System.out.println(d + " " + whole + " " + rounded);\n        System.out.println((int) \'A\' + " " + (char) 66);\n        System.out.println(Math.sqrt(144) + " " + Math.pow(2, 10));\n        System.out.println(Math.max(17, 42) + " " + Math.abs(-8));\n        System.out.println(Math.ceil(4.1) + " " + Math.floor(4.9));\n        int dice = (int) (Math.random() * 6) + 1;   // 1 to 6\n        System.out.println(dice >= 1 && dice <= 6);\n    }\n}',
      out: '25.0 9 10\n65 B\n12.0 1024.0\n42 8\n5.0 4.0\ntrue'
    }
  ],
  lab: {
    title: 'Hands-on Lab 02: a GST bill calculator',
    steps: [
      ['Create Bill.java with constants for the GST rate and a discount rate.', 'public class Bill {\n    public static void main(String[] args) {\n        final double GST_RATE = 0.18;\n        final double DISCOUNT_RATE = 0.10;\n    }\n}', 'Constants are final and written in UPPER_SNAKE_CASE, so nobody changes them by accident.'],
      ['Add variables for item price and quantity, and compute the subtotal.', 'int price = 1299;\nint quantity = 2;\ndouble subtotal = price * quantity;', 'price * quantity is an int (2598) that is widened to 2598.0 when stored in a double.'],
      ['Apply the discount, then GST on the discounted amount.', 'double discount = subtotal * DISCOUNT_RATE;\ndouble taxable = subtotal - discount;\ndouble gst = taxable * GST_RATE;\ndouble total = taxable + gst;', 'Order matters: GST is charged on the price after discount.'],
      ['Print each line of the bill and the total rounded to two decimals.', 'System.out.println("Subtotal: " + subtotal);\nSystem.out.println("Discount: " + discount);\nSystem.out.println("GST:      " + gst);\nSystem.out.println("Total:    " + Math.round(total * 100) / 100.0);', 'Multiplying by 100, rounding and dividing by 100.0 keeps two decimal places. Module 03 shows printf, a cleaner way.'],
      ['Break it on purpose: change 100.0 to 100 in the last line and compare the result.', 'Math.round(total * 100) / 100', 'Math.round returns a long, so dividing by the int 100 does integer division and the paise disappear. This is the integer-division trap in real code.']
    ]
  },
  examples: [
    {
      title: 'Overflow and how long fixes it',
      code: 'public class Overflow {\n    public static void main(String[] args) {\n        int max = Integer.MAX_VALUE;\n        System.out.println("int max: " + max);\n        System.out.println("max + 1: " + (max + 1));\n        long safe = (long) max + 1;\n        System.out.println("as long: " + safe);\n        int population = 1_400_000_000;\n        long doubled = population * 2L;      // 2L makes it long arithmetic\n        System.out.println("doubled: " + doubled);\n    }\n}',
      out: 'int max: 2147483647\nmax + 1: -2147483648\nas long: 2147483648\ndoubled: 2800000000',
      explanation: 'An int cannot hold a value above 2,147,483,647, so adding 1 wraps around to the most negative int without any error. Converting one operand to long before the arithmetic (with a cast or the L suffix) makes Java compute in 64 bits.'
    },
    {
      title: 'Digits of a number with / and %',
      code: 'public class Digits {\n    public static void main(String[] args) {\n        int n = 4729;\n        int thousands = n / 1000;\n        int hundreds = n / 100 % 10;\n        int tens = n / 10 % 10;\n        int ones = n % 10;\n        System.out.println(thousands + " " + hundreds + " " + tens + " " + ones);\n        System.out.println("Sum of digits: " + (thousands + hundreds + tens + ones));\n        System.out.println("Is even? " + (n % 2 == 0));\n    }\n}',
      out: '4 7 2 9\nSum of digits: 22\nIs even? false',
      explanation: 'Integer division by a power of ten removes digits from the right, and % 10 keeps only the last digit. Combining them extracts any digit. n % 2 == 0 is the standard even-number test.'
    }
  ],
  best: [
    'Use int for whole numbers, long for very large counts and timestamps, double for decimals, boolean for yes/no.',
    'Declare constants with final and UPPER_SNAKE_CASE names.',
    'Make one operand a double before dividing when you need a decimal result.',
    'Use parentheses to make precedence obvious, especially with + and Strings.',
    'Compare Strings with equals(), never with ==.',
    'Keep increments on their own lines instead of hiding them inside expressions.'
  ],
  mistakes: [
    'Expecting 7 / 2 to be 3.5: integer division drops the fraction.',
    'Using = instead of == in conditions.',
    'Forgetting L on large long literals: long big = 9876543210; does not compile.',
    'Assuming (int) 9.99 rounds to 10; casting truncates to 9.',
    'Printing "Total: " + a + b and getting joined digits instead of a sum.',
    'Ignoring overflow when multiplying large ints.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Convert a temperature from Celsius to Fahrenheit (F = C × 9 / 5 + 32) for 37.5 °C.\n2. Given total seconds, print hours, minutes and seconds (try 7384).\n3. Swap the values of two int variables using a third variable, then without one (using + and -).\n4. Compute simple interest (P × R × T / 100) for P = 50000, R = 7.5, T = 3.\n5. Print the last digit and the sum of digits of a three-digit number.\n6. Predict, then check: "A" + 1 + 2, 1 + 2 + "A", \'A\' + 1, (char) (\'A\' + 1).'
  },
  mini: {
    title: 'Mini project: student marks report',
    objective: 'Calculate total, percentage and pass status for one student.',
    requirements: [
      'Store marks of five subjects (out of 100) in int variables.',
      'Compute total (int) and percentage (double) correctly, avoiding integer division.',
      'A boolean passed is true when every subject is at least 35 and the percentage is at least 40.',
      'Print a neat report with name, total, percentage rounded to two decimals and pass status.'
    ],
    deliverable: 'MarksReport.java with sample output for one pass case and one fail case.'
  },
  takeaways: [
    'Every variable has a type; Java checks types at compile time.',
    'Eight primitives: byte, short, int, long, float, double, char, boolean. Use int, long, double and boolean most.',
    'int / int is integer division; use a double operand for decimals. % gives the remainder.',
    '&& and || short-circuit; compare Strings with equals().',
    'Widening is automatic; narrowing needs a cast, and casts truncate.'
  ],
  quickRef: [
    'int a = 7; double d = 2.5; long big = 9_000_000_000L; char c = \'A\'; boolean ok = true;',
    'final double RATE = 0.18;   var n = 10;',
    '7 / 2 = 3 · 7 / 2.0 = 3.5 · 7 % 2 = 1',
    'x++ (use then add) · ++x (add then use) · total += 5',
    '(int) 9.99 = 9 · Math.round(9.5) = 10 · Math.pow(2, 10) = 1024.0'
  ],
  refs: [
    ['Primitive data types (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html'],
    ['Operators (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/operators.html'],
    ['Java language basics (dev.java)', 'https://dev.java/learn/language-basics/'],
    ['java.lang.Math API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html'],
    ['Local variable type inference (var)', 'https://openjdk.org/projects/amber/guides/lvti-style-guide']
  ],
  quiz: [
    ['What is the value of 17 / 5 in Java?', ['3.4', '3', '4', '2'], 1, 'Both operands are int, so the fraction is dropped: 3.'],
    ['What does 17 % 5 evaluate to?', ['2', '3', '3.4', '0'], 0, '17 = 3 × 5 + 2, so the remainder is 2.'],
    ['What does "Sum: " + 2 + 3 print?', ['Sum: 5', 'Sum: 23', 'Sum: 2 3', 'A compile error'], 1, 'Evaluation is left to right; once a String is involved, + joins text.'],
    ['Which declaration is correct for the number 9876543210?', ['int n = 9876543210;', 'long n = 9876543210;', 'long n = 9876543210L;', 'double n = 9876543210L;'], 2, 'The literal is too large for int, so it needs the L suffix and a long variable.'],
    ['What is (int) 7.9?', ['8', '7', '7.9', 'A compile error'], 1, 'Casting to int truncates the decimal part.']
  ],

  skills: ['Choose correct data types', 'Write arithmetic and logical expressions', 'Avoid integer division and overflow bugs', 'Cast safely between types'],
  prereq: ['Module 01: compile and run a program'],
  analogy: 'Variables are like labelled containers in a kitchen. A small spice box (byte) holds a little, a big rice tin (long) holds a lot, and the label (type) tells you what may go inside. You would not pour oil into the salt box, and Java will not let you put text into an int.',
  why: 'Every calculation in real software, from shopping carts to salary slips, depends on choosing the right type and the right operator. Integer division, overflow and String concatenation are among the most common bugs in beginner code and the most common questions in placement tests.',
  workflow: {
    title: 'How Java evaluates an expression',
    nodes: [
      ['read', 'Read', 'Look up variable values', 'total = 245, count = 3', 'Values 245 and 3', 'Java reads the current value of every variable used in the expression.'],
      ['types', 'Check types', 'Decide the arithmetic type', 'int and int', 'Integer arithmetic', 'If both operands are int, the operation is done in int. If one is double, the other is promoted to double.'],
      ['order', 'Apply precedence', 'Which operator first', '2 + 3 * 4', '3 * 4 first', 'Higher-precedence operators run first; equal levels go left to right. Parentheses override everything.'],
      ['compute', 'Compute', 'Do the arithmetic', '245 / 3', '81', 'Integer division drops the fraction. Remainder, overflow and short-circuit rules apply here.'],
      ['convert', 'Convert', 'Fit the target type', '81 into a double', '81.0', 'Assignment widens automatically or needs a cast for narrowing.'],
      ['store', 'Store', 'Write into the variable', '81.0', 'avg = 81.0', 'The result goes into the variable on the left of =. Check it against a value you calculated by hand.']
    ],
    explanation: 'Values are read, the arithmetic type is chosen from the operand types, precedence orders the operations, the result is computed and finally converted to fit the variable. Most bugs happen at the “check types” step.'
  },
  caseStudy: {
    title: 'The lost paise in a billing app',
    problem: 'A shop’s billing program showed totals that were always a few paise short compared with a calculator.',
    data: 'Prices stored as int rupees, a discount computed as price * 10 / 100, and totals rounded with integer division.',
    steps: ['A developer printed every intermediate value.', 'They found price * 10 / 100 dropped fractions on every line item.', 'They switched to computing in paise (long) and only formatting as rupees when printing.', 'They added test cases with known totals.'],
    result: 'Totals matched exactly. Many payment systems store money as whole paise (long) or use BigDecimal for exact decimal arithmetic.',
    limitations: 'double is fine for learning, but it cannot represent every decimal exactly; professional money code uses long paise or BigDecimal.'
  },
  exercises: [
    { title: 'Integer division', objective: 'Predict integer arithmetic.', problem: 'What does System.out.println(29 / 4); print?', answer: 7, verify: 'public class Main { public static void main(String[] a) { System.out.println(29 / 4); } }', hints: ['Both numbers are int.', '4 × 7 = 28.'], solution: ['29 / 4 in integers is 7 with a remainder of 1.', 'The fraction is dropped.'], explanation: 'Use 29 / 4.0 to get 7.25.' },
    { title: 'Remainder', objective: 'Use the % operator.', problem: 'What is the value of 100 % 7?', answer: 2, verify: 'public class Main { public static void main(String[] a) { System.out.println(100 % 7); } }', hints: ['7 × 14 = 98.'], solution: ['100 − 98 = 2.'], explanation: '% is used for even/odd checks, last digits and wrapping around.' },
    { title: 'String and numbers', type: 'Short answer', objective: 'Understand + with Strings.', problem: 'What does System.out.println(1 + 2 + "3" + 4 + 5); print?', accept: ['3345'], verify: 'public class Main { public static void main(String[] a) { System.out.println(1 + 2 + "3" + 4 + 5); } }', hints: ['Work left to right.', '1 + 2 happens before any String appears.'], solution: ['1 + 2 = 3.', '3 + "3" = "33".', '"33" + 4 = "334", then + 5 = "3345".'], explanation: 'After the first String, every + joins text.' },
    { title: 'Postfix and prefix', objective: 'Trace increments.', problem: 'int x = 4; int y = x++ + ++x; What is y?', answer: 10, verify: 'public class Main { public static void main(String[] a) { int x = 4; int y = x++ + ++x; System.out.println(y); } }', hints: ['x++ gives 4, then x is 5.', '++x makes x 6 and gives 6.'], solution: ['Left operand: 4 (x becomes 5).', 'Right operand: x becomes 6, value 6.', '4 + 6 = 10.'], explanation: 'This is legal but unreadable; real code keeps increments on separate lines.' },
    { title: 'Pick the type', objective: 'Choose primitive types.', problem: 'Which type should store a mobile number such as 9876543210 if you must store it as a number?', options: ['int', 'long', 'short', 'float'], answer: 1, hints: ['int stops at about 2.1 billion.'], solution: ['9,876,543,210 is larger than the int maximum.', 'long holds it exactly.'], explanation: 'In real apps phone numbers are usually stored as String, because they are identifiers, not quantities.' }
  ],
  checks: [
    ['What is printed by System.out.println(10 / 4 * 4);?', ['10', '8', '10.0', '16'], 1, '10 / 4 is 2 (integer division), and 2 * 4 is 8.'],
    ['Which operator skips its right side when the left side is false?', ['||', '&&', '!', '=='], 1, '&& short-circuits on false, which makes count != 0 && total / count > 50 safe.'],
    ['What does Math.round(4.5) return?', ['4', '5', '4.5', '5.0'], 1, 'Math.round rounds halves up and returns a long: 5.']
  ],
  cheat: ['int · long (L) · double · boolean · char \'A\' · String "A"', '7/2=3 · 7/2.0=3.5 · 7%2=1', '&& || ! short-circuit · equals() for Strings', 'widening auto · (int) cast truncates'],
  next: 'Module 03 works with text: Strings and their methods, StringBuilder, reading input with Scanner, and formatted output with printf.'
};
