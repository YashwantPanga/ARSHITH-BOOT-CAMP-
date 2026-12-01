export default {
  n: 4,
  title: 'Making Decisions: if, else and switch',
  description: 'Blocks and scope, the if statement, if-else and else-if ladders, nested decisions, combining conditions, the conditional (ternary) operator, the classic switch statement and fall-through, modern switch expressions with arrows and yield, and how to choose between them.',
  intro: 'Real programs do not run every line in a straight line. An ATM gives cash only if your balance is enough. A shopping app gives free delivery only if the order is above a limit. A result portal prints Distinction, First Class or Fail depending on the marks. Each of these is a decision, and decisions are what make a program intelligent.\n\nJava decides with boolean conditions, the true/false expressions you met in Module 02. The if statement runs a block of code only when a condition is true, and else gives an alternative. For choosing among many fixed values, such as menu options or days of the week, the switch statement and the newer switch expression are cleaner.\n\nIn this module you will write decision logic that is correct, complete and readable. You will also learn to test every branch, because a decision with three outcomes needs at least three test cases. This habit of testing each path is one of the most valuable skills a developer can build.',
  objectives: [
    'Explain blocks and the scope of variables declared inside them.',
    'Write if, if-else and else-if ladders that cover every case exactly once.',
    'Combine conditions with &&, || and ! and simplify them.',
    'Use the conditional (ternary) operator for simple two-way values.',
    'Write classic switch statements and explain fall-through and break.',
    'Write modern switch expressions with arrows, multiple labels and yield.'
  ],
  terms: [
    ['Condition', 'A boolean expression that decides which code runs, such as marks >= 40.'],
    ['Block', 'Statements grouped between { and }. A block can be used anywhere a single statement is allowed.'],
    ['Scope', 'The part of a program where a variable can be used. A variable declared in a block exists only inside it.'],
    ['Branch', 'One possible path through a decision, such as the if part or the else part.'],
    ['else-if ladder', 'A chain of if / else if / else that checks conditions in order and runs only the first true branch.'],
    ['Nested if', 'An if statement placed inside another if or else block.'],
    ['Ternary operator', 'condition ? valueIfTrue : valueIfFalse, an expression that picks one of two values.'],
    ['switch statement', 'A statement that jumps to the case matching a value.'],
    ['Fall-through', 'In a classic switch, continuing into the next case when there is no break.'],
    ['switch expression', 'A switch that produces a value, written with case X -> result (Java 14+).'],
    ['yield', 'Keyword that returns a value from a block inside a switch expression.'],
    ['Dangling else', 'An else that belongs to the nearest unmatched if, which can surprise you without braces.']
  ],
  diagramTitle: 'How an else-if ladder chooses one path',
  ascii: '               marks\n                 |\n         [ marks >= 75 ? ]--yes--> "Distinction"\n                 | no\n         [ marks >= 60 ? ]--yes--> "First class"\n                 | no\n         [ marks >= 40 ? ]--yes--> "Pass"\n                 | no\n               "Fail"\n\n  Only the FIRST true condition runs. Order the checks from most to least specific.',
  diagramExplain: 'Java tests each condition from the top. As soon as one is true, its block runs and the rest of the ladder is skipped. If none is true, the final else runs. Putting marks >= 40 first would wrongly label every distinction student as Pass.',
  sections: [
    {
      h: '1. Blocks and scope',
      t: 'A block is a group of statements inside curly braces { }. You have already used blocks for the class and the main method. Inside a method, a block lets you treat several statements as one, which is exactly what an if statement needs: “if the condition is true, do all of these”.\n\nA variable declared inside a block exists only inside that block, from the line where it is declared to the closing brace. This region is called its scope. Once the block ends, the variable is gone, and using it outside gives a compile error: cannot find symbol. Scope keeps programs tidy, because temporary helper variables cannot leak into the rest of the code.\n\nIf you need a value after the block ends, declare the variable before the block and assign it inside. For example, declare String grade; above an if-else ladder, assign grade in each branch, and print it after the ladder. The compiler checks that every possible path assigns grade before it is printed, which protects you from forgetting a case.\n\nJava does not allow two variables with the same name in overlapping scopes inside a method. Declaring int count inside a block when count already exists outside is an error. This prevents a whole class of confusing bugs found in other languages.',
      code: 'public class Scope {\n    public static void main(String[] args) {\n        int marks = 68;\n        String result;                 // declared outside the blocks\n        if (marks >= 40) {\n            int bonus = 2;             // exists only inside this block\n            result = "Pass with " + (marks + bonus);\n        } else {\n            result = "Fail";\n        }\n        System.out.println(result);\n        // System.out.println(bonus);  // error: cannot find symbol\n    }\n}',
      out: 'Pass with 70'
    },
    {
      h: '2. if and if-else',
      t: 'The simplest decision is if (condition) statement. The condition must be in parentheses and must be a boolean. If it is true, the statement or block runs; if it is false, it is skipped and the program continues after it. Add else to give an alternative that runs when the condition is false. Exactly one of the two branches runs, never both and never neither.\n\nAlways use braces, even for a single statement. Without braces, only the first statement belongs to the if, and indentation does not change that. Writing if (balance < 0) System.out.println("Overdrawn"); sendAlert(); calls sendAlert() every time, however the lines are indented. Apple once shipped a serious security bug caused by exactly this kind of missing brace.\n\nConditions can be any boolean expression: a comparison, a method that returns boolean such as name.isEmpty(), or a boolean variable. With a boolean variable, write if (isMember), not if (isMember == true); the extra comparison adds nothing.\n\nThe example decides whether an order gets free delivery. Notice the test values: one just above the limit, one exactly at it, and one below. Boundary values like these find most bugs in conditions, because the difference between > and >= shows up only at the boundary.',
      code: 'public class Delivery {\n    public static void main(String[] args) {\n        final int FREE_LIMIT = 499;\n        int[] orders = {650, 499, 320};\n        for (int amount : orders) {\n            if (amount >= FREE_LIMIT) {\n                System.out.println(amount + ": free delivery");\n            } else {\n                int shortBy = FREE_LIMIT - amount;\n                System.out.println(amount + ": add Rs " + shortBy + " more for free delivery");\n            }\n        }\n    }\n}',
      out: '650: free delivery\n499: free delivery\n320: add Rs 179 more for free delivery'
    },
    {
      h: '3. else-if ladders and nested decisions',
      t: 'When there are more than two outcomes, chain conditions with else if. Java checks them from the top and runs only the first branch whose condition is true; the rest are skipped. A final else catches everything that matched nothing. This is the standard way to turn a number into a category: marks into grades, income into tax slabs, temperature into “cold, pleasant, hot”.\n\nOrder matters. Put the most specific or strictest condition first. If you check marks >= 40 before marks >= 75, a student with 90 matches the first condition and is labelled Pass. Because the ladder stops at the first match, the later conditions do not need lower limits: in else if (marks >= 60), you already know marks is below 75.\n\nYou can also put an if inside another if. This is called nesting, and it is natural when a second question only makes sense after the first is answered: if the user is logged in, then check whether they are an admin. Keep nesting shallow, two or three levels at most. Deep nesting is hard to read; combining conditions with && or returning early from a method usually flattens it.\n\nWithout braces, an else belongs to the nearest if that has no else, regardless of indentation. This “dangling else” is another reason to always write braces.',
      code: 'public class Grades {\n    public static void main(String[] args) {\n        int[] all = {92, 75, 64, 41, 18};\n        for (int marks : all) {\n            String grade;\n            if (marks >= 90) {\n                grade = "A+";\n            } else if (marks >= 75) {\n                grade = "A";\n            } else if (marks >= 60) {\n                grade = "B";\n            } else if (marks >= 40) {\n                grade = "C";\n            } else {\n                grade = "F";\n            }\n            System.out.println(marks + " -> " + grade);\n        }\n    }\n}',
      out: '92 -> A+\n75 -> A\n64 -> B\n41 -> C\n18 -> F'
    },
    {
      h: '4. Combining and simplifying conditions',
      t: 'Real rules often have several parts. A student gets a certificate if they passed the exam and attended at least 75% of classes. A ticket is discounted if the passenger is a child or a senior citizen. Use && for “and”, || for “or”, and ! for “not”, and put each part in parentheses when mixing them so the meaning is unmistakable.\n\nRemember that && is evaluated before ||. So a || b && c means a || (b && c). If you meant (a || b) && c, you must write the parentheses. When a rule is complicated, give its parts names: boolean isChild = age < 12; boolean isSenior = age >= 60; if (isChild || isSenior) reads like the business rule itself.\n\nDe Morgan’s laws help you simplify negations. !(a && b) is the same as !a || !b, and !(a || b) is the same as !a && !b. So “not (adult and member)” is “not adult or not member”. These laws are useful when you want to write the “reject” condition from an “accept” condition, and they often appear in aptitude tests.\n\nTo test whether a value lies in a range, use two comparisons joined by &&: age >= 18 && age <= 60. Java does not allow the mathematical shortcut 18 <= age <= 60; it is a compile error, because 18 <= age produces a boolean, and a boolean cannot be compared with 60.',
      code: 'public class Ticket {\n    public static void main(String[] args) {\n        int[] ages = {8, 25, 67};\n        boolean hasStudentId = true;\n        for (int age : ages) {\n            boolean isChild = age < 12;\n            boolean isSenior = age >= 60;\n            boolean isStudent = age >= 18 && age <= 25 && hasStudentId;\n            int price = 200;\n            if (isChild || isSenior) {\n                price = 100;\n            } else if (isStudent) {\n                price = 150;\n            }\n            System.out.println("Age " + age + ": Rs " + price);\n        }\n        boolean a = true, b = false;\n        System.out.println(!(a && b) == (!a || !b));   // De Morgan\n    }\n}',
      out: 'Age 8: Rs 100\nAge 25: Rs 150\nAge 67: Rs 100\ntrue'
    },
    {
      h: '5. The conditional (ternary) operator',
      t: 'Sometimes a decision only chooses between two values. Java has a compact operator for this: condition ? valueIfTrue : valueIfFalse. It is called the ternary operator because it has three parts. String status = marks >= 40 ? "Pass" : "Fail"; does in one line what an if-else with two assignments does in five.\n\nThe ternary operator is an expression, so it produces a value and can be used inside other expressions, including println and string concatenation: System.out.println("You have " + n + (n == 1 ? " item" : " items"));. This is a neat way to get singular and plural right.\n\nUse it only for simple choices. Nested ternaries such as a ? b : c ? d : e are legal but hard to read and easy to get wrong; an else-if ladder or a switch expression is clearer. A good rule: if you have to think twice to read a ternary, rewrite it as an if.\n\nBoth result values should have compatible types. If one is an int and the other a double, the result is a double. Mixing unrelated types, such as a String and an int, is allowed only when the result is used as an Object or a String, and is a common source of confusion, so keep both sides the same type.',
      code: 'public class Ternary {\n    public static void main(String[] args) {\n        int marks = 38;\n        String status = marks >= 40 ? "Pass" : "Fail";\n        System.out.println(status);\n        for (int n = 0; n <= 2; n++) {\n            System.out.println("You have " + n + (n == 1 ? " item" : " items"));\n        }\n        int a = 17, b = 42;\n        int bigger = a > b ? a : b;\n        System.out.println("Bigger: " + bigger);\n    }\n}',
      out: 'Fail\nYou have 0 items\nYou have 1 item\nYou have 2 items\nBigger: 42'
    },
    {
      h: '6. The classic switch statement',
      t: 'When you compare one value against many fixed options, a long else-if ladder of == checks becomes repetitive. The switch statement is designed for this. switch (value) { case 1: ... break; case 2: ... break; default: ... } jumps directly to the matching case. The value can be an int, char, String, enum or their wrapper types, but not a double or a boolean.\n\nThe classic switch has a surprising rule: after the matching case runs, execution falls through into the next case unless a break statement stops it. Forgetting break is one of the most common Java bugs, because the program happily runs the code for the following cases too. Sometimes fall-through is useful on purpose, to let several cases share code, but it should then be clearly commented.\n\nThe default case runs when no other case matches, like the final else of a ladder. It is good practice to always include default, even if it only prints an error message, so unexpected values do not pass silently.\n\nThe example shows both the correct use of break and an intentional fall-through where Saturday and Sunday share the same code. Compare the output with what you expect before you read it.',
      code: 'public class ClassicSwitch {\n    public static void main(String[] args) {\n        int option = 2;\n        switch (option) {\n            case 1:\n                System.out.println("Check balance");\n                break;\n            case 2:\n                System.out.println("Withdraw cash");\n                break;\n            case 3:\n                System.out.println("Mini statement");\n                break;\n            default:\n                System.out.println("Invalid option");\n        }\n        String day = "SUN";\n        switch (day) {\n            case "SAT":            // falls through on purpose\n            case "SUN":\n                System.out.println("Weekend");\n                break;\n            default:\n                System.out.println("Weekday");\n        }\n        int n = 1;\n        switch (n) {               // missing breaks: a classic bug\n            case 1: System.out.println("one");\n            case 2: System.out.println("two");\n            default: System.out.println("other");\n        }\n    }\n}',
      out: 'Withdraw cash\nWeekend\none\ntwo\nother'
    },
    {
      h: '7. Modern switch expressions',
      t: 'Java 14 introduced a cleaner form of switch. With arrow labels, case X -> statement, there is no fall-through at all, so break is not needed. Several values can share one case, separated by commas: case "SAT", "SUN" -> "Weekend". This removes the most common switch bug entirely.\n\nEven better, switch can now be an expression that produces a value. String type = switch (day) { case "SAT", "SUN" -> "Weekend"; default -> "Weekday"; }; assigns the result directly. Notice the semicolon after the closing brace, because the whole thing is part of an assignment statement. When a switch expression covers an enum, the compiler checks that every constant is handled.\n\nIf a case needs several statements before producing its value, use a block and the keyword yield to return the value from it: case 3 -> { int x = compute(); yield x * 2; }. yield is to a switch expression what return is to a method.\n\nFor new code, prefer the arrow form. It is shorter, safer and expresses “map this value to that result” clearly. You still need to read classic switches, because millions of lines of existing code and many exam questions use them.',
      code: 'public class ModernSwitch {\n    public static void main(String[] args) {\n        String[] days = {"MON", "SAT", "WED", "SUN"};\n        for (String day : days) {\n            String type = switch (day) {\n                case "SAT", "SUN" -> "Weekend";\n                case "MON", "TUE", "WED", "THU", "FRI" -> "Weekday";\n                default -> "Unknown";\n            };\n            System.out.println(day + " is a " + type);\n        }\n        int month = 2;\n        int year = 2024;\n        int daysInMonth = switch (month) {\n            case 4, 6, 9, 11 -> 30;\n            case 2 -> {\n                boolean leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;\n                yield leap ? 29 : 28;\n            }\n            default -> 31;\n        };\n        System.out.println("Days in month " + month + " of " + year + ": " + daysInMonth);\n    }\n}',
      out: 'MON is a Weekday\nSAT is a Weekend\nWED is a Weekday\nSUN is a Weekend\nDays in month 2 of 2024: 29'
    },
    {
      h: '8. Choosing the right tool and testing every branch',
      t: 'Use if-else when conditions involve ranges or several different variables, such as marks >= 75 or age < 12 && hasTicket. Use a switch when you compare one value against a list of exact constants, such as menu numbers, command words or enum values. Use the ternary operator only for a simple choice between two values.\n\nEvery decision creates paths through your program, and each path needs at least one test. For an else-if ladder with five grades, test a value inside each grade and the boundary values: 90, 89, 75, 74, 60, 59, 40, 39. Bugs in decisions almost always sit at the boundaries, where >= should have been > or the other way round.\n\nWatch for impossible or unhandled values. What does your grade program do with marks of 105 or -3? Professional code validates input first and handles bad values explicitly, for example with an if at the start that prints an error. In Module 10 you will learn to signal such problems with exceptions.\n\nFinally, keep decision logic readable. Give complex conditions names, avoid deep nesting, and prefer switch expressions over long ladders of equality checks. Code that reads like the business rule is code that stays correct when the rule changes.',
      table: [
        ['Situation', 'Best choice', 'Example'],
        ['Ranges or multiple variables', 'if / else if / else', 'marks >= 75, age < 12 && hasId'],
        ['One value, many exact options', 'switch expression (arrows)', 'menu option, day name, enum'],
        ['Choose between two values', 'Ternary ?:', 'n == 1 ? "item" : "items"'],
        ['Shared code for several options', 'case A, B -> ...', 'case "SAT", "SUN" -> "Weekend"'],
        ['Unexpected input', 'Validation if + default', 'if (marks < 0 || marks > 100) ...']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 04: an income-tax slab calculator',
    steps: [
      ['Create Tax.java with an annual income value (try several values later).', 'public class Tax {\n    public static void main(String[] args) {\n        long income = 1_150_000;\n        double tax;\n    }\n}', 'Use long for rupee amounts that can exceed int comfortably, and declare tax before the ladder so it can be printed after it.'],
      ['Write an else-if ladder for simplified slabs: up to 3 lakh 0%, up to 7 lakh 5% of the amount above 3 lakh, up to 10 lakh 20000 + 10% above 7 lakh, above 10 lakh 50000 + 20% above 10 lakh.', 'if (income <= 300_000) {\n    tax = 0;\n} else if (income <= 700_000) {\n    tax = (income - 300_000) * 0.05;\n} else if (income <= 1_000_000) {\n    tax = 20_000 + (income - 700_000) * 0.10;\n} else {\n    tax = 50_000 + (income - 1_000_000) * 0.20;\n}', 'Each branch assumes the earlier conditions were false, so it only needs an upper limit. These slabs are simplified for practice, not current law.'],
      ['Print the tax and the effective rate with printf.', 'System.out.printf("Tax: Rs %,.2f%n", tax);\nSystem.out.printf("Effective rate: %.2f%%%n", tax * 100 / income);', 'For 11,50,000 the tax is 50,000 + 1,50,000 × 20% = 80,000, an effective rate of about 6.96%.'],
      ['Test the boundaries: 300000, 300001, 700000, 700001, 1000000, 1000001.', 'long[] tests = {300_000, 300_001, 700_000, 700_001, 1_000_000, 1_000_001};', 'Put the ladder in a loop over tests. Each boundary should move smoothly into the next slab without jumps.'],
      ['Add validation: print an error for a negative income.', 'if (income < 0) {\n    System.out.println("Income cannot be negative");\n    return;\n}', 'return leaves main immediately. Validating first keeps the main logic simple.']
    ]
  },
  examples: [
    {
      title: 'Leap year and day-of-week names',
      code: 'public class Calendar {\n    public static void main(String[] args) {\n        int[] years = {1900, 2000, 2024, 2026};\n        for (int y : years) {\n            boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;\n            System.out.println(y + (leap ? " is" : " is not") + " a leap year");\n        }\n        for (int d = 1; d <= 7; d += 3) {\n            String name = switch (d) {\n                case 1 -> "Monday";\n                case 2 -> "Tuesday";\n                case 3 -> "Wednesday";\n                case 4 -> "Thursday";\n                case 5 -> "Friday";\n                case 6 -> "Saturday";\n                case 7 -> "Sunday";\n                default -> "Invalid";\n            };\n            System.out.println(d + " = " + name);\n        }\n    }\n}',
      out: '1900 is not a leap year\n2000 is a leap year\n2024 is a leap year\n2026 is not a leap year\n1 = Monday\n4 = Thursday\n7 = Sunday',
      explanation: 'A year is a leap year if it is divisible by 4 but not by 100, unless it is also divisible by 400. 1900 fails the century rule; 2000 passes because of the 400 rule. The switch expression maps a number to a name with no break statements.'
    },
    {
      title: 'Largest of three numbers, three ways',
      code: 'public class Largest {\n    public static void main(String[] args) {\n        int a = 34, b = 91, c = 57;\n        int max1;\n        if (a >= b && a >= c) {\n            max1 = a;\n        } else if (b >= c) {\n            max1 = b;\n        } else {\n            max1 = c;\n        }\n        int max2 = a > b ? (a > c ? a : c) : (b > c ? b : c);\n        int max3 = Math.max(a, Math.max(b, c));\n        System.out.println(max1 + " " + max2 + " " + max3);\n    }\n}',
      out: '91 91 91',
      explanation: 'The ladder is the clearest. The nested ternary works but is hard to read. Math.max is the shortest and the one professionals use, because it relies on tested library code.'
    }
  ],
  best: [
    'Always use braces for if, else and loops, even for one statement.',
    'Order else-if conditions from most to least specific.',
    'Name complex conditions with boolean variables so they read like the rule.',
    'Prefer arrow-style switch expressions in new code; include default.',
    'Validate input at the start and handle impossible values explicitly.',
    'Test every branch and every boundary value.'
  ],
  mistakes: [
    'Writing if (x = 5) instead of if (x == 5).',
    'Putting a semicolon after the condition: if (marks >= 40); { ... } runs the block always.',
    'Ordering a ladder so a general condition hides the specific ones.',
    'Forgetting break in a classic switch and falling into the next case.',
    'Writing 18 <= age <= 60 instead of age >= 18 && age <= 60.',
    'Using == to compare Strings in conditions.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Read a number and print whether it is positive, negative or zero, and whether it is even or odd.\n2. Read three sides and print whether they form a triangle, and if so whether it is equilateral, isosceles or scalene.\n3. Electricity bill: first 100 units Rs 3, next 100 units Rs 5, above 200 units Rs 8 per unit. Print the bill for 250 units.\n4. Read a character and print whether it is a vowel, consonant, digit or special character.\n5. Write a menu-driven calculator using a switch expression on +, -, *, /, handling division by zero.\n6. Convert a month number to its name and number of days, including leap years for February.'
  },
  mini: {
    title: 'Mini project: ATM menu simulation',
    objective: 'Simulate one ATM session with a menu and balance checks.',
    requirements: [
      'Start with a balance and a PIN stored in variables; read the PIN and stop after a wrong PIN.',
      'Show a menu: 1 Balance, 2 Deposit, 3 Withdraw, 4 Exit, and read the choice.',
      'Use a switch for the menu. Withdrawals must be multiples of 100 and not exceed the balance.',
      'Print clear messages for every invalid choice or amount.'
    ],
    deliverable: 'Atm.java with sample runs that show every branch, including errors.'
  },
  takeaways: [
    'A variable declared in a block lives only inside that block.',
    'An else-if ladder runs only the first true branch; order conditions carefully.',
    '&& binds tighter than ||; use parentheses and named booleans for clarity.',
    'condition ? a : b picks one of two values.',
    'Classic switch falls through without break; arrow switch expressions do not and can return values.'
  ],
  quickRef: [
    'if (c) { } else if (d) { } else { }',
    'String s = ok ? "Yes" : "No";',
    'switch (x) { case 1: ...; break; default: ... }',
    'var r = switch (x) { case 1, 2 -> "low"; default -> "high"; };',
    'case 3 -> { ...; yield value; }'
  ],
  refs: [
    ['The if-then and if-then-else statements', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/if.html'],
    ['The switch statement (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/switch.html'],
    ['Switch expressions (JEP 361)', 'https://openjdk.org/jeps/361'],
    ['Branching with switch expressions (dev.java)', 'https://dev.java/learn/language-basics/switch-expression/'],
    ['Control flow statements (dev.java)', 'https://dev.java/learn/language-basics/controlling-flow/']
  ],
  quiz: [
    ['In an else-if ladder, how many branches run when several conditions are true?', ['All the true ones', 'Only the first true one', 'Only the last true one', 'None'], 1, 'Java stops at the first true condition and skips the rest.'],
    ['What happens in a classic switch when a case has no break?', ['Compile error', 'Execution falls through into the next case', 'The switch restarts', 'Only default runs'], 1, 'Without break, the following cases run too.'],
    ['What is the value of (7 > 3) ? "A" : "B"?', ['"A"', '"B"', 'true', '7'], 0, 'The condition is true, so the first value is chosen.'],
    ['Which is the correct Java test for age between 18 and 60 inclusive?', ['18 <= age <= 60', 'age >= 18 && age <= 60', 'age >= 18 || age <= 60', 'age in 18..60'], 1, 'Both comparisons must be true, joined with &&.'],
    ['In a switch expression, which keyword returns a value from a block?', ['return', 'break', 'yield', 'continue'], 2, 'yield produces the value of a block inside a switch expression.']
  ],

  skills: ['Write correct if-else ladders', 'Combine conditions with logical operators', 'Use switch statements and expressions', 'Test decision boundaries'],
  prereq: ['Module 02: boolean expressions and operators', 'Module 03: comparing Strings'],
  analogy: 'An else-if ladder is like a railway signal system at a junction. The train checks the first signal; if it is green, it takes that track and ignores all the others. Only if it is red does it look at the next signal. A switch is like a lift: you press floor 4 and it goes straight to floor 4 without checking every floor on the way.',
  why: 'Business rules, from discounts to eligibility to tax, are decisions. Wrong decision logic gives wrong bills, wrong grades and wrong access. Interviewers test it with boundary questions, and real bugs hide in the branch nobody tested.',
  workflow: {
    title: 'Designing decision logic',
    nodes: [
      ['rule', 'Write the rule', 'State it in plain words', 'Business requirement', 'Clear rule', 'Write the rule as sentences first, for example “below 40 fails, 40 to 59 is C”. Unclear rules make unclear code.'],
      ['cases', 'List the cases', 'Every outcome and boundary', 'The rule', 'Outcomes and limits', 'List each outcome and the exact boundary values between them. Decide whether boundaries are included.'],
      ['tool', 'Pick the tool', 'if, switch or ternary', 'Kind of comparison', 'Structure', 'Ranges need if-else; exact values suit a switch; a two-way value suits ?:.'],
      ['order', 'Order the checks', 'Specific before general', 'Conditions', 'Correct ladder', 'Put strict conditions first and add a final else or default for everything else.'],
      ['validate', 'Validate input', 'Reject impossible values', 'Raw input', 'Safe input', 'Check for negative, too large or empty values before the main logic.'],
      ['test', 'Test each path', 'One case per branch + boundaries', 'Program', 'Confidence', 'Run a value inside every branch and on both sides of every boundary.']
    ],
    explanation: 'Write the rule, list the cases, choose the construct, order the checks, validate input and test every path. This process turns vague requirements into reliable decision code.'
  },
  caseStudy: {
    title: 'Free delivery that cost a startup money',
    problem: 'An online grocery store meant to give free delivery on orders of Rs 500 or more, but complaints showed some Rs 500 orders were charged.',
    data: 'The code said if (amount > 500), and testing used only 300 and 800.',
    steps: ['Support staff found that exactly Rs 500 orders were charged delivery.', 'A developer read the condition and saw > instead of >=.', 'They fixed it and added boundary tests at 499, 500 and 501.', 'The team added “test the boundary” to their code-review checklist.'],
    result: 'The bug was a one-character fix, but it took weeks to notice because no test sat on the boundary.',
    limitations: 'Simplified story; the lesson about boundary tests applies to every decision rule.'
  },
  exercises: [
    { title: 'Trace the ladder', type: 'Short answer', objective: 'Follow an else-if ladder.', problem: 'int t = 30; String s; if (t > 35) s = "Hot"; else if (t > 25) s = "Warm"; else if (t > 15) s = "Pleasant"; else s = "Cold"; What is s?', accept: ['Warm'], verify: 'public class Main { public static void main(String[] a) { int t = 30; String s; if (t > 35) s = "Hot"; else if (t > 25) s = "Warm"; else if (t > 15) s = "Pleasant"; else s = "Cold"; System.out.println(s); } }', hints: ['30 > 35 is false.', '30 > 25 is true.'], solution: ['The first true condition is t > 25.', 'The ladder stops there.'], explanation: 't > 15 is also true, but it is never checked.' },
    { title: 'Fall-through count', objective: 'Understand switch fall-through.', problem: 'int x = 2; int count = 0; switch (x) { case 1: count++; case 2: count++; case 3: count++; default: count++; } What is count?', answer: 3, verify: 'public class Main { public static void main(String[] a) { int x = 2; int count = 0; switch (x) { case 1: count++; case 2: count++; case 3: count++; default: count++; } System.out.println(count); } }', hints: ['Execution starts at case 2.', 'There are no break statements.'], solution: ['case 2, case 3 and default all run.', 'count becomes 3.'], explanation: 'Arrow-style switches never fall through, which avoids this surprise.' },
    { title: 'Short-circuit safety', objective: 'Use && to guard an operation.', problem: 'int count = 0; Which condition is safe to evaluate without an exception?', options: ['100 / count > 5 && count != 0', 'count != 0 && 100 / count > 5', '100 / count > 5 || count == 0', 'count == 0 & 100 / count > 5'], answer: 1, hints: ['&& stops early when the left side is false.'], solution: ['count != 0 is false, so the division never runs.'], explanation: 'Put the guard on the left of &&.' },
    { title: 'Ternary value', type: 'Short answer', objective: 'Evaluate the conditional operator.', problem: 'int a = 5, b = 9; What does System.out.println(a % 2 == 0 ? a : b * 2); print?', accept: ['18'], verify: 'public class Main { public static void main(String[] x) { int a = 5, b = 9; System.out.println(a % 2 == 0 ? a : b * 2); } }', hints: ['Is 5 even?'], solution: ['5 % 2 is 1, so the condition is false.', 'The result is b * 2 = 18.'], explanation: 'Only the chosen side is evaluated.' },
    { title: 'Boundary values', objective: 'Pick good test values.', problem: 'A rule says “discount if age is 60 or more”. Which set of test ages best checks the boundary?', options: ['20, 40', '59, 60, 61', '100, 200', '0, 1'], answer: 1, hints: ['Test just below, at and just above the limit.'], solution: ['59 should get no discount, 60 and 61 should.'], explanation: 'Boundary tests catch > versus >= mistakes.' }
  ],
  checks: [
    ['What is wrong with: if (score > 50); { System.out.println("Good"); }', ['Nothing', 'The semicolon ends the if, so the block always runs', 'score must be a String', 'Braces are not allowed'], 1, 'The empty statement ; becomes the if body.'],
    ['Which types can a Java switch work on?', ['double and boolean', 'int, char, String and enums', 'Only int', 'Any object'], 1, 'switch works on integral types, their wrappers, String and enums (and patterns in newer versions).'],
    ['What does !(a || b) equal by De Morgan’s law?', ['!a || !b', '!a && !b', 'a && b', 'a || !b'], 1, 'NOT (A OR B) = (NOT A) AND (NOT B).']
  ],
  cheat: ['if / else if / else: first true wins', 'c ? a : b', 'classic switch: break or fall through', 'switch expr: case A, B -> v; yield in blocks'],
  next: 'Module 05 repeats work automatically with while, do-while and for loops, and shows how to design algorithms step by step.'
};
