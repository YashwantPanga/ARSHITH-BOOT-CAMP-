export default {
  n: 6,
  title: 'Methods: Building Blocks of Programs',
  description: 'Methods as black boxes, defining and calling static methods, parameters and arguments, pass-by-value, return values, boolean and String methods, overloading, local and class (static) variables, the call stack, command-line arguments, javadoc comments, and top-down design with methods.',
  intro: 'As programs grow, writing everything inside main becomes unmanageable. A real application has thousands of lines, and if they all sat in one block, nobody could understand, test or change them. Methods solve this. A method is a named block of code that performs one task, such as calculating GST, checking whether a number is prime or printing a report header.\n\nYou have already used many methods written by others: println, Math.sqrt, name.length(). You did not need to know how they work inside; you only needed their name, what to pass in and what comes back. This is the black-box idea, and it is the most important idea in software design. In this module you will write your own black boxes.\n\nBy the end you will split programs into small, well-named methods, pass information into them with parameters, get results back with return values, and document them so others can use them without reading their code. Good method design is what separates a student program from professional code.',
  objectives: [
    'Explain methods as black boxes with an interface and an implementation.',
    'Define and call static methods with parameters and return values.',
    'Explain pass-by-value and what it means for primitive arguments.',
    'Overload methods and understand how Java chooses between them.',
    'Distinguish local variables, parameters and static (class) variables and their scope.',
    'Document methods with javadoc and design programs top-down with methods.'
  ],
  terms: [
    ['Method', 'A named block of code that performs a task and can be called from elsewhere.'],
    ['Black box', 'Something you use through its interface without needing to know how it works inside.'],
    ['Signature', 'A method’s name together with its parameter types, such as max(int, int).'],
    ['Parameter', 'A variable in the method header that receives a value when the method is called.'],
    ['Argument', 'The actual value passed to a parameter in a method call.'],
    ['Return type', 'The type of value a method sends back; void means it returns nothing.'],
    ['return', 'The statement that ends a method and, for non-void methods, sends a value back.'],
    ['Pass-by-value', 'Java copies the argument value into the parameter; changing the parameter does not change the caller’s variable.'],
    ['Overloading', 'Defining several methods with the same name but different parameter lists.'],
    ['Static variable', 'A variable declared in the class with static, shared by all methods and existing as long as the program runs.'],
    ['Call stack', 'The memory structure that keeps track of which method called which, with each call’s local variables.'],
    ['Javadoc', 'A /** ... */ comment with tags like @param and @return used to generate documentation.']
  ],
  diagramTitle: 'A method is a black box with an interface',
  ascii: '          arguments                         return value\n   gst(1000.0, 18) ----->  +----------------------+  ----> 180.0\n                           | static double gst(   |\n                           |   double amount,     |\n                           |   int ratePercent)   |\n                           |  {                   |\n                           |   return amount *    |\n                           |     ratePercent/100.0|\n                           |  }                   |\n                           +----------------------+\n   Caller needs only the INTERFACE: name, parameter types, return type, meaning.\n   The IMPLEMENTATION inside can change without changing any caller.',
  diagramExplain: 'The caller passes arguments in and receives a return value. It never sees the variables or statements inside the method. As long as the interface and its meaning stay the same, the implementation can be improved or fixed without touching the rest of the program.',
  sections: [
    {
      h: '1. Methods as black boxes',
      t: 'Think about a TV remote. You press “volume up” and the volume increases. You do not know, or need to know, which circuits and signals make it happen. The buttons are the interface; the electronics inside are the implementation. A method works the same way: its name, parameters and return type form the interface, and the statements inside are the implementation.\n\nThe interface should be simple and clearly documented, and the implementation should be hidden. This has big benefits. You can use a method without understanding its details, which lets a large team work in parallel. The method’s author can improve the implementation, for example making it faster, and every caller benefits automatically without changing a single line.\n\nMethods also remove repetition. If the GST calculation appears in ten places and the rate changes, you would have to find and fix all ten, and you will miss one. Put it in one method, call it from ten places, and the change is made once. Programmers call this the DRY principle: Don’t Repeat Yourself.\n\nFinally, methods make code readable. A main method that says printHeader(); readMarks(); printReport(); reads like a table of contents. Each method can be read, tested and debugged on its own.'
    },
    {
      h: '2. Defining and calling a method',
      t: 'A method definition has a header and a body. For now all our methods are static, which means they belong to the class and can be called directly from main, just like main itself. The header looks like this: static returnType name(parameterList). For example, static void printLine(int length) defines a method named printLine that takes one int and returns nothing (void).\n\nTo call a method, write its name followed by arguments in parentheses: printLine(20);. When Java reaches the call, it jumps into the method, copies 20 into the parameter length, runs the body, and then returns to the line right after the call. Methods in the same class can call each other by name; methods in another class are called with the class name, like Math.sqrt(2).\n\nMethod names are verbs or verb phrases in camelCase that say what the method does: printReport, calculateTotal, isEligible, findMax. A method should do one thing. If you find yourself naming a method calculateTotalAndPrintAndSave, it is three methods.\n\nThe order of methods in a class does not matter; Java finds them all before running. By convention, main is often placed first or last, with helper methods grouped logically.',
      code: 'public class Banner {\n    public static void main(String[] args) {\n        printLine(24);\n        printCentered("CodeLekho Java", 24);\n        printLine(24);\n    }\n\n    static void printLine(int length) {\n        System.out.println("=".repeat(length));\n    }\n\n    static void printCentered(String text, int width) {\n        int left = (width - text.length()) / 2;\n        System.out.println(" ".repeat(left) + text);\n    }\n}',
      out: '========================\n     CodeLekho Java\n========================'
    },
    {
      h: '3. Parameters, arguments and pass-by-value',
      t: 'Parameters are variables listed in the method header; arguments are the actual values supplied by the caller. In static double area(double width, double height), width and height are parameters. In area(4, 2.5), 4 and 2.5 are the arguments. Arguments are matched to parameters by position, so the order matters: the first argument goes to the first parameter.\n\nThe argument types must fit the parameter types. An int argument can be passed to a double parameter, because Java widens it automatically, but a double cannot be passed to an int parameter without a cast. The number of arguments must match the number of parameters exactly.\n\nJava always passes arguments by value. The value of the argument is copied into the parameter, and the method works with its own copy. If a method changes its parameter, the caller’s variable is unaffected. So a method void addBonus(int marks) { marks += 5; } cannot change the caller’s marks. To give a new value back, the method must return it.\n\nFor objects such as arrays and StringBuilder, the value that is copied is the reference, the arrow pointing to the object. The method then points at the same object as the caller and can change that object’s contents, which the caller will see. You will see this in Module 07 with arrays. The rule is still pass-by-value; it is just that the value is a reference.',
      code: 'public class PassByValue {\n    public static void main(String[] args) {\n        int marks = 70;\n        addBonus(marks);\n        System.out.println("After addBonus: " + marks);        // unchanged\n        marks = withBonus(marks);\n        System.out.println("After withBonus: " + marks);       // changed by return\n        StringBuilder sb = new StringBuilder("Hi");\n        shout(sb);\n        System.out.println(sb);                                // object was changed\n    }\n\n    static void addBonus(int m) {\n        m += 5;                       // changes only the local copy\n    }\n\n    static int withBonus(int m) {\n        return m + 5;\n    }\n\n    static void shout(StringBuilder text) {\n        text.append("!!!");           // same object as the caller\n    }\n}',
      out: 'After addBonus: 70\nAfter withBonus: 75\nHi!!!'
    },
    {
      h: '4. Return values',
      t: 'A method that computes something should usually return it rather than print it. static double gst(double amount, int rate) { return amount * rate / 100.0; } hands back a number the caller can print, add to a total, compare or store. Printing inside the method would make it useless for anything except printing.\n\nThe return type in the header must match what the method returns. A double method must return a double (or a value that widens to one) on every path through its body. If one branch of an if-else forgets to return, the compiler reports missing return statement. A void method returns nothing, but can still use a bare return; to leave early.\n\nreturn ends the method immediately, even inside a loop. This is very useful: a search method can return as soon as it finds what it wants. Methods that answer a yes/no question return boolean and are usually named isSomething or hasSomething: isPrime(n), isLeapYear(y), hasDigit(s). They read naturally in conditions: if (isPrime(n)).\n\nA method can return only one value. When you need several results, you can return an array, an object (Module 08) or a record (Module 11). Often, though, needing several results is a hint that the method is doing more than one job.',
      code: 'public class Returns {\n    public static void main(String[] args) {\n        System.out.println(gst(2500, 18));\n        System.out.println(isPrime(97) + " " + isPrime(91));\n        System.out.println(grade(83));\n        double total = 2500 + gst(2500, 18);\n        System.out.printf("Total: %.2f%n", total);\n    }\n\n    static double gst(double amount, int ratePercent) {\n        return amount * ratePercent / 100.0;\n    }\n\n    static boolean isPrime(int n) {\n        if (n < 2) return false;\n        for (int d = 2; d * d <= n; d++) {\n            if (n % d == 0) return false;   // leave as soon as we know\n        }\n        return true;\n    }\n\n    static String grade(int marks) {\n        if (marks >= 75) return "Distinction";\n        if (marks >= 60) return "First class";\n        if (marks >= 40) return "Pass";\n        return "Fail";\n    }\n}',
      out: '450.0\ntrue false\nDistinction\nTotal: 2950.00'
    },
    {
      h: '5. Overloading',
      t: 'Java allows several methods with the same name in one class, as long as their parameter lists differ in number, type or order of types. This is called overloading. println is the most famous example: there are versions for int, double, char, boolean, String and Object, so println(5) and println("five") both work.\n\nWhen you call an overloaded method, the compiler picks the version whose parameters best match the arguments. area(5) might call the square version and area(4, 3) the rectangle version. If an exact match does not exist, Java tries widening conversions, so area(4, 3) could call area(double, double) if there is no area(int, int).\n\nThe return type alone cannot distinguish overloads. int total(int a, int b) and double total(int a, int b) cannot both exist, because a call total(1, 2) would be ambiguous. Parameter names do not matter either; only the types count. The method name plus parameter types is called the signature, and every method in a class must have a unique signature.\n\nOverload when the methods do the same conceptual job for different inputs. If they do different jobs, give them different names. A method named calculate that sometimes computes tax and sometimes prints a bill is confusing, however legal it is.',
      code: 'public class Overload {\n    public static void main(String[] args) {\n        System.out.println(area(5));            // square\n        System.out.println(area(4, 3));         // rectangle\n        System.out.println(area(2.0));          // circle (double)\n        System.out.println(max(3, 9) + " " + max(3, 9, 6) + " " + max(2.5, 1.5));\n    }\n\n    static int area(int side) { return side * side; }\n    static int area(int width, int height) { return width * height; }\n    static double area(double radius) { return Math.round(Math.PI * radius * radius * 100) / 100.0; }\n\n    static int max(int a, int b) { return a > b ? a : b; }\n    static int max(int a, int b, int c) { return max(max(a, b), c); }\n    static double max(double a, double b) { return a > b ? a : b; }\n}',
      out: '25\n12\n12.57\n9 9 2.5'
    },
    {
      h: '6. Local and static variables, and the call stack',
      t: 'Variables declared inside a method, including its parameters, are local variables. They are created when the method is called and destroyed when it returns, and no other method can see them. Two methods can both have a variable named count without any conflict, because each lives in its own method.\n\nSometimes several methods must share a value that lasts for the whole program, such as a counter of how many invoices were printed. Declare it in the class, outside every method, with the static keyword: static int invoiceCount = 0;. All static methods in the class can read and change it. Constants shared across methods are declared static final, such as static final double GST_RATE = 0.18;.\n\nUse shared static variables sparingly. Any method can change them, so when one has a wrong value, the bug could be anywhere. Prefer passing values as parameters and returning results; use static fields for true constants and a few genuinely global counters.\n\nBehind the scenes, Java tracks method calls on the call stack. Each call pushes a frame holding that call’s parameters and local variables; when the method returns, its frame is popped. When an exception occurs, the stack trace you see is a printout of this stack, listing which method called which. Very deep or endless chains of calls overflow the stack, which you will meet with recursion in Module 13.',
      code: 'public class Counter {\n    static final double GST_RATE = 0.18;      // shared constant\n    static int invoiceCount = 0;              // shared state\n\n    public static void main(String[] args) {\n        printInvoice("Asha", 1200);\n        printInvoice("Ravi", 450);\n        System.out.println("Invoices printed: " + invoiceCount);\n    }\n\n    static void printInvoice(String name, double amount) {\n        invoiceCount++;\n        double total = amount * (1 + GST_RATE);   // local variable\n        System.out.printf("#%d %s: %.2f%n", invoiceCount, name, total);\n    }\n}',
      out: '#1 Asha: 1416.00\n#2 Ravi: 531.00\nInvoices printed: 2'
    },
    {
      h: '7. Command-line arguments and javadoc',
      t: 'The parameter String[] args in main receives command-line arguments. When you run java Greet Asha Pune, args[0] is "Asha" and args[1] is "Pune". args.length tells you how many were given. Arguments always arrive as Strings, so convert numbers with Integer.parseInt(args[0]) or Double.parseDouble(args[1]). Many real tools, such as git and javac itself, are controlled this way.\n\nAlways check args.length before reading args, because users forget arguments. Printing a short usage message like Usage: java Greet <name> <city> is a professional touch. In an IDE you can set program arguments in the run configuration.\n\nPublic methods that others will call deserve documentation. A javadoc comment starts with /** and sits directly above the method. The first sentence summarizes what the method does. @param describes each parameter, @return describes the result, and @throws (Module 10) describes errors. The javadoc tool turns these comments into HTML pages like the official Java API documentation, and IDEs show them when you hover over a call.\n\nWrite documentation for the caller, not for yourself: what the method does, what each parameter means including units and valid ranges, and what it returns. Do not describe the internal steps; those may change.',
      code: '/** Greets a user. Run with: java Greet Asha Pune */\npublic class Greet {\n    public static void main(String[] args) {\n        if (args.length < 2) {\n            System.out.println("Usage: java Greet <name> <city>");\n            return;\n        }\n        System.out.println(greeting(args[0], args[1]));\n    }\n\n    /**\n     * Builds a greeting for a learner.\n     *\n     * @param name the learner\'s first name, not empty\n     * @param city the learner\'s city\n     * @return a one-line greeting such as "Hello Asha from Pune!"\n     */\n    static String greeting(String name, String city) {\n        return "Hello " + name + " from " + city + "!";\n    }\n}'
    },
    {
      h: '8. Top-down design with methods',
      t: 'Methods make top-down design natural. Start with main and write it as a short list of calls to methods that do not exist yet, using names that describe the steps: int[] marks = readMarks(); printReport(marks);. Then write each of those methods, again breaking any complex step into smaller methods, until every method is simple enough to write directly.\n\nA good method is short (often 5 to 20 lines), does one thing, has a name that says exactly what it does, takes everything it needs as parameters, and returns its result instead of printing it when possible. Such methods are easy to test: call them with known inputs and check the outputs, no keyboard or screen needed.\n\nYou can also build bottom-up: write small, reliable utility methods first (isPrime, digitSum, reverse) and combine them into bigger solutions. Most real work mixes both directions. The goal is the same: a program made of small, well-named, independently understandable pieces.\n\nThe example solves a complete problem, finding special numbers in a range, using small methods. Notice that main reads almost like the problem statement, and each helper can be tested on its own.',
      code: 'public class SpecialNumbers {\n    public static void main(String[] args) {\n        for (int n = 100; n <= 999; n++) {\n            if (isArmstrong(n)) System.out.print(n + " ");\n        }\n        System.out.println();\n        System.out.println(reverse(12345) + " " + isPalindrome(12321) + " " + digitSum(9999));\n    }\n\n    static int digitSum(int n) {\n        int sum = 0;\n        while (n > 0) { sum += n % 10; n /= 10; }\n        return sum;\n    }\n\n    static int reverse(int n) {\n        int r = 0;\n        while (n > 0) { r = r * 10 + n % 10; n /= 10; }\n        return r;\n    }\n\n    static boolean isPalindrome(int n) {\n        return n == reverse(n);\n    }\n\n    static boolean isArmstrong(int n) {\n        int digits = String.valueOf(n).length();\n        int sum = 0;\n        for (int t = n; t > 0; t /= 10) {\n            sum += (int) Math.pow(t % 10, digits);\n        }\n        return sum == n;\n    }\n}',
      out: '153 370 371 407\n54321 true 36'
    }
  ],
  lab: {
    title: 'Hands-on Lab 06: a reusable maths utility class',
    steps: [
      ['Create MathUtils.java with a main method and an empty static method factorial.', 'public class MathUtils {\n    public static void main(String[] args) {\n        System.out.println(factorial(5));\n    }\n\n    static long factorial(int n) {\n        long result = 1;\n        for (int i = 2; i <= n; i++) result *= i;\n        return result;\n    }\n}', 'Use long: 20! = 2,432,902,008,176,640,000 still fits, but 13! already overflows an int.'],
      ['Add gcd and lcm, with lcm calling gcd.', 'static int gcd(int a, int b) {\n    while (b != 0) { int r = a % b; a = b; b = r; }\n    return a;\n}\n\nstatic int lcm(int a, int b) {\n    return a / gcd(a, b) * b;\n}', 'Dividing before multiplying avoids overflow. lcm(12, 18) = 36.'],
      ['Add an overloaded power method for int and double bases.', 'static long power(int base, int exp) {\n    long r = 1;\n    for (int i = 0; i < exp; i++) r *= base;\n    return r;\n}\n\nstatic double power(double base, int exp) {\n    double r = 1;\n    for (int i = 0; i < exp; i++) r *= base;\n    return r;\n}', 'power(2, 10) calls the int version (1024); power(1.5, 2) calls the double version (2.25).'],
      ['Write javadoc for each method with @param and @return.', '/**\n * Greatest common divisor using Euclid\'s algorithm.\n * @param a first number, a >= 0\n * @param b second number, b >= 0\n * @return the largest number dividing both a and b\n */', 'Hover over a call in your IDE to see the documentation appear.'],
      ['Test every method from main with known answers and print PASS or FAIL.', 'check(factorial(5) == 120, "factorial");\ncheck(gcd(84, 36) == 12, "gcd");\ncheck(lcm(12, 18) == 36, "lcm");\n\nstatic void check(boolean ok, String name) {\n    System.out.println((ok ? "PASS " : "FAIL ") + name);\n}', 'This is a hand-made unit test. Module 10 introduces JUnit, the professional tool for the same idea.']
    ]
  },
  examples: [
    {
      title: 'A menu program built from methods',
      code: 'public class Converter {\n    public static void main(String[] args) {\n        double[] celsius = {0, 37, 100};\n        for (double c : celsius) {\n            System.out.printf("%.1f C = %.1f F%n", c, toFahrenheit(c));\n        }\n        System.out.printf("%.2f km = %.2f miles%n", 42.195, kmToMiles(42.195));\n        System.out.println(formatDuration(3725));\n    }\n\n    static double toFahrenheit(double c) {\n        return c * 9 / 5 + 32;\n    }\n\n    static double kmToMiles(double km) {\n        return km * 0.621371;\n    }\n\n    static String formatDuration(int seconds) {\n        return String.format("%02d:%02d:%02d", seconds / 3600, seconds % 3600 / 60, seconds % 60);\n    }\n}',
      out: '0.0 C = 32.0 F\n37.0 C = 98.6 F\n100.0 C = 212.0 F\n42.20 km = 26.22 miles\n01:02:05',
      explanation: 'Each conversion is a tiny, testable method that returns a value. main only loops and prints. If a formula is wrong, you fix it in exactly one place.'
    },
    {
      title: 'Validating input with boolean methods',
      code: 'public class Validate {\n    public static void main(String[] args) {\n        String[] phones = {"9876543210", "98765", "98765abc10", "5876543210"};\n        for (String p : phones) {\n            System.out.println(p + " -> " + (isValidMobile(p) ? "valid" : "invalid"));\n        }\n    }\n\n    static boolean isValidMobile(String s) {\n        if (s.length() != 10) return false;\n        if (!allDigits(s)) return false;\n        char first = s.charAt(0);\n        return first >= \'6\' && first <= \'9\';\n    }\n\n    static boolean allDigits(String s) {\n        for (char ch : s.toCharArray()) {\n            if (!Character.isDigit(ch)) return false;\n        }\n        return true;\n    }\n}',
      out: '9876543210 -> valid\n98765 -> invalid\n98765abc10 -> invalid\n5876543210 -> invalid',
      explanation: 'isValidMobile checks the rules one by one and returns false as soon as one fails (early return). allDigits is a reusable helper. Indian mobile numbers have 10 digits and start with 6 to 9.'
    }
  ],
  best: [
    'Give each method one job and a verb name that says what it does.',
    'Return results instead of printing them, so methods can be reused and tested.',
    'Pass data in through parameters; avoid shared static variables except constants.',
    'Keep methods short; extract a new method when a block needs a comment to explain it.',
    'Use early return to handle special cases first.',
    'Document public methods with javadoc: summary, @param and @return.'
  ],
  mistakes: [
    'Expecting a method to change a primitive argument in the caller.',
    'Forgetting to return a value on every path (missing return statement).',
    'Ignoring the returned value: calling gst(1000, 18); and not using the result.',
    'Trying to overload by return type only.',
    'Reading args[0] without checking args.length.',
    'Writing giant methods that read, calculate and print all at once.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write int countVowels(String s) and test it on three words.\n2. Write boolean isPerfect(int n) and print all perfect numbers below 10,000.\n3. Write overloaded methods average(int, int), average(int, int, int) and average(double, double).\n4. Write String reverseWords(String sentence) that reverses the order of words.\n5. Write a method that returns the n-th Fibonacci number and print the first 15.\n6. Use command-line arguments: java Calc 12 + 30 should print 42.'
  },
  mini: {
    title: 'Mini project: student result processor',
    objective: 'Build a marks report using well-designed methods.',
    requirements: [
      'Methods: readMarks, total, average, highest, lowest, grade(int) and printReport.',
      'main must contain only calls to these methods.',
      'Every method except printReport returns a value and does no printing.',
      'Add javadoc to all methods and a check method that tests total, average and grade.'
    ],
    deliverable: 'ResultProcessor.java with test output showing PASS for each check.'
  },
  takeaways: [
    'A method is a black box: interface (name, parameters, return type) plus hidden implementation.',
    'Arguments are matched to parameters by position and passed by value.',
    'return sends one value back and ends the method; void methods return nothing.',
    'Overloads share a name but differ in parameter types or count.',
    'Local variables live per call; static fields are shared. Design top-down with small methods.'
  ],
  quickRef: [
    'static int add(int a, int b) { return a + b; }',
    'static void show(String s) { System.out.println(s); }',
    'static boolean isEven(int n) { return n % 2 == 0; }',
    'Overload: f(int) · f(int, int) · f(double)',
    'args.length · Integer.parseInt(args[0]) · /** @param @return */'
  ],
  refs: [
    ['Defining methods (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html'],
    ['Passing information to a method', 'https://docs.oracle.com/javase/tutorial/java/javaOO/arguments.html'],
    ['Returning a value from a method', 'https://docs.oracle.com/javase/tutorial/java/javaOO/returnvalue.html'],
    ['How to write doc comments (javadoc)', 'https://www.oracle.com/technical-resources/articles/java/javadoc-tool.html'],
    ['Command-line arguments', 'https://docs.oracle.com/javase/tutorial/essential/environment/cmdLineArgs.html']
  ],
  quiz: [
    ['What does a method with return type void return?', ['0', 'null', 'Nothing', 'An empty String'], 2, 'void means the method returns no value.'],
    ['static void inc(int x) { x++; } After int a = 5; inc(a); what is a?', ['6', '5', '0', 'Compile error'], 1, 'Java passes a copy of the value; the caller’s variable is unchanged.'],
    ['Which pair can NOT be overloads in the same class?', ['f(int) and f(double)', 'f(int) and f(int, int)', 'int f(int) and double f(int)', 'f(String) and f(int)'], 2, 'Methods cannot differ only by return type.'],
    ['When you run java App 10 20, what is args[1]?', ['10', '"20"', '20 as an int', 'App'], 1, 'Command-line arguments are Strings; args[1] is "20".'],
    ['Why is returning a value usually better than printing inside a method?', ['It is faster', 'The caller can reuse, test and combine the value', 'Printing is not allowed', 'It uses less memory'], 1, 'Returned values can be stored, compared, printed or tested.']
  ],

  skills: ['Define and call methods', 'Use parameters and return values', 'Overload methods', 'Design programs with methods', 'Write javadoc'],
  prereq: ['Module 05: loops', 'Module 04: conditions'],
  analogy: 'A method is like ordering at a juice shop. You say “mango, large” (arguments), the shopkeeper does the work behind the counter (implementation) and hands you a glass (return value). You do not need to know the recipe, and if the shop buys a better mixer, you still order the same way.',
  why: 'Every professional Java program is organized into methods, and later into classes. Interviewers ask you to write small methods (isPrime, reverse, isPalindrome) and judge how clean they are. Good method design makes code easier to test, reuse and change.',
  workflow: {
    title: 'Designing a method',
    nodes: [
      ['job', 'Name the job', 'One task, verb name', 'A step in your program', 'Method name', 'Describe the task in a short verb phrase such as calculateGst or isEligible.'],
      ['inputs', 'Choose inputs', 'Parameters with types', 'What the task needs', 'Parameter list', 'List exactly the data the method needs; avoid reading shared variables.'],
      ['output', 'Choose output', 'Return type', 'What the caller needs back', 'Return type', 'Return a value when the caller needs a result; use void only for actions like printing.'],
      ['body', 'Write the body', 'Implementation', 'Inputs', 'Result', 'Handle special cases with early returns, then the main logic. Keep it short.'],
      ['document', 'Document', 'javadoc', 'Interface', 'Usable black box', 'Summarize what it does, each @param and the @return value.'],
      ['test', 'Test', 'Known inputs and answers', 'Method', 'Confidence', 'Call it with normal, boundary and invalid inputs and check the results.']
    ],
    explanation: 'Name the job, choose inputs and output, write the body, document and test. Small, well-defined methods are the foundation for the classes you will design in Module 08.'
  },
  caseStudy: {
    title: 'One rate change, nine bugs',
    problem: 'A billing system calculated GST with copy-pasted formulas in nine different screens. When a rate changed, two screens were missed and customers received wrong invoices.',
    data: 'Nine copies of amount * 18 / 100 spread across the code.',
    steps: ['The team searched the code for every GST formula.', 'They created one method calculateGst(amount, category).', 'All nine screens were changed to call the method.', 'They wrote tests for the method with known amounts.'],
    result: 'The next rate change was a one-line edit with tests proving it correct everywhere.',
    limitations: 'Simplified; real tax rules depend on category and region, which the method’s parameters can capture.'
  },
  exercises: [
    { title: 'Pass-by-value', objective: 'Predict the effect of a call.', problem: 'static void triple(int n) { n = n * 3; } What does this print? int x = 4; triple(x); System.out.println(x);', answer: 4, verify: 'public class Main { static void triple(int n) { n = n * 3; } public static void main(String[] a) { int x = 4; triple(x); System.out.println(x); } }', hints: ['The method receives a copy.'], solution: ['triple changes its own copy to 12.', 'x in main is still 4.'], explanation: 'Return the new value and assign it to change x.' },
    { title: 'Which overload?', type: 'Short answer', objective: 'Predict overload resolution.', problem: 'static String f(int a) { return "int"; } static String f(double a) { return "double"; } What does System.out.println(f(5)); print?', accept: ['int'], verify: 'public class Main { static String f(int a) { return "int"; } static String f(double a) { return "double"; } public static void main(String[] x) { System.out.println(f(5)); } }', hints: ['5 is an int literal.'], solution: ['An exact match f(int) exists, so it is chosen.'], explanation: 'f(5.0) would call the double version.' },
    { title: 'Return value', objective: 'Trace a method with a loop.', problem: 'static int f(int n) { int s = 0; for (int i = 1; i <= n; i++) if (n % i == 0) s += i; return s; } What is f(12)?', answer: 28, verify: 'public class Main { static int f(int n) { int s = 0; for (int i = 1; i <= n; i++) if (n % i == 0) s += i; return s; } public static void main(String[] a) { System.out.println(f(12)); } }', hints: ['It adds all divisors of n.', 'Divisors of 12: 1, 2, 3, 4, 6, 12.'], solution: ['1 + 2 + 3 + 4 + 6 + 12 = 28.'], explanation: 'This is the sum-of-divisors function used in perfect-number checks.' },
    { title: 'Missing return', objective: 'Spot compile errors.', problem: 'Why does this not compile? static int sign(int n) { if (n > 0) return 1; else if (n < 0) return -1; }', options: ['n must be double', 'When n is 0, no value is returned', 'if cannot contain return', 'int methods cannot return negative numbers'], answer: 1, hints: ['Consider every possible value of n.'], solution: ['For n == 0 neither branch runs.', 'Add return 0; at the end.'], explanation: 'The compiler checks that every path returns a value.' }
  ],
  checks: [
    ['What is a method’s signature?', ['Its return type and name', 'Its name and parameter types', 'Its javadoc', 'Its body'], 1, 'The signature is the name plus the parameter types; it must be unique in a class.'],
    ['Where does a local variable stop existing?', ['When the program ends', 'When its method returns (at the end of its block)', 'Never', 'When main ends'], 1, 'Locals live in the method’s stack frame.'],
    ['Which javadoc tag describes the result of a method?', ['@param', '@return', '@result', '@output'], 1, '@return documents the value the method gives back.']
  ],
  cheat: ['static type name(params) { return v; }', 'pass-by-value: copies, not variables', 'overload by parameter types, not return', 'args[] · Integer.parseInt · /** javadoc */'],
  next: 'Module 07 stores many values together with arrays and two-dimensional arrays, and introduces searching and sorting.'
};
