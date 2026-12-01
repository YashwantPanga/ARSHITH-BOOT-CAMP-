export default {
  n: 10,
  title: 'Exceptions and Robust Programs',
  description: 'Correctness versus robustness, what exceptions are, reading stack traces, try-catch-finally, multiple catches, the exception hierarchy, checked versus unchecked exceptions, throw and throws, custom exceptions, try-with-resources, defensive programming with validation and assertions, and unit testing with JUnit.',
  intro: 'A correct program gives the right answer for valid input. A robust program also behaves sensibly when things go wrong: the user types letters where a number was expected, a file is missing, the network drops, or a calculation divides by zero. Real users and real environments are unpredictable, and professional software must handle them without crashing or corrupting data.\n\nJava’s main tool for this is the exception. When something goes wrong, code throws an exception object describing the problem. The normal flow stops, and Java looks for code that has promised to handle that kind of problem. If none is found, the program ends with a stack trace. With try and catch you decide where and how problems are handled.\n\nIn this module you will read stack traces like a detective, catch and throw exceptions, design your own exception classes, close resources safely, and use validation, assertions and unit tests to find bugs early. These skills are what make code trustworthy enough for banks, hospitals and payment systems.',
  objectives: [
    'Explain the difference between correct and robust programs, and read a stack trace.',
    'Handle exceptions with try, catch and finally, including multiple and multi-catch blocks.',
    'Describe the exception hierarchy and the difference between checked and unchecked exceptions.',
    'Signal errors with throw, declare them with throws, and create custom exception classes.',
    'Release resources safely with try-with-resources.',
    'Apply defensive programming: validation, assertions and unit tests with JUnit.'
  ],
  terms: [
    ['Exception', 'An object representing an unusual event or error that interrupts the normal flow of a program.'],
    ['Throw', 'To signal an exception, either by the JVM or with the throw statement.'],
    ['Catch', 'To handle an exception in a catch block so the program can continue or recover.'],
    ['Stack trace', 'A printed list of method calls that led to an exception, newest first, with line numbers.'],
    ['try block', 'Code that might throw an exception, followed by catch and/or finally blocks.'],
    ['finally', 'A block that always runs after try (and catch), used for cleanup.'],
    ['Checked exception', 'An exception the compiler forces you to catch or declare, such as IOException.'],
    ['Unchecked exception', 'A RuntimeException or its subclasses, usually caused by bugs, not checked by the compiler.'],
    ['throws', 'A clause in a method header declaring the checked exceptions the method may throw.'],
    ['Custom exception', 'Your own exception class, usually extending Exception or RuntimeException.'],
    ['try-with-resources', 'A try form that automatically closes resources such as files and Scanners.'],
    ['Assertion', 'An assert statement that checks a condition that must be true if the program is correct.']
  ],
  diagramTitle: 'How an exception travels up the call stack',
  ascii: '  main()  ---calls--->  processOrder()  ---calls--->  parseQuantity("abc")\n                                                         |\n                                     Integer.parseInt throws\n                                     NumberFormatException\n                                                         |\n   no catch here?  <----------------- propagates up -----+\n        |\n  processOrder(): try { ... } catch (NumberFormatException e) { use default 1 }\n        |                                ^ handled here, program continues\n\n  If nobody catches it: JVM prints the stack trace and the thread ends.\n\n  Throwable\n   +-- Error                (JVM problems: OutOfMemoryError - do not catch)\n   +-- Exception            (checked: IOException, SQLException ...)\n        +-- RuntimeException (unchecked: NullPointer, ArithmeticException,\n                              ArrayIndexOutOfBounds, NumberFormat ...)',
  diagramExplain: 'An exception thrown deep in the call chain moves up through the callers until it reaches a matching catch block. Each method in between stops at the point of the call. If no method catches it, the program prints the stack trace. The class hierarchy decides what a catch block can handle and what the compiler checks.',
  sections: [
    {
      h: '1. Correctness, robustness and exceptions',
      t: 'Two qualities matter in every program. Correctness means the program produces the right results for the inputs it was designed for. Robustness means it behaves reasonably for everything else: invalid input, missing files, full disks, lost connections. A calculator that adds correctly is correct; a calculator that says “please enter a number” instead of crashing when you type “ten” is also robust.\n\nBefore exceptions, programs signalled errors with special return values such as -1 or null, and every caller had to remember to check them. Many forgot, and errors were silently ignored until something broke far away. Exceptions solve this: an error cannot be ignored by accident. Either some code handles it, or the program stops loudly and shows where the problem occurred.\n\nYou have already met several exceptions: ArithmeticException for integer division by zero, ArrayIndexOutOfBoundsException for a bad index, NullPointerException for using a null reference, NumberFormatException when Integer.parseInt gets "abc", and InputMismatchException when Scanner expects a number. Each is a class, and each object carries a message describing what went wrong.\n\nReading a stack trace is a core skill. The first line names the exception class and its message. The lines below, each starting with at, list the methods that were running, newest first, with file names and line numbers. Start reading at the top and look for the first line that mentions your own code; that is usually where to look.',
      code: 'public class StackTrace {\n    public static void main(String[] args) {\n        System.out.println(average(new int[] {}));\n    }\n\n    static int average(int[] values) {\n        int sum = 0;\n        for (int v : values) sum += v;\n        return sum / values.length;      // length is 0\n    }\n}',
      out: 'Exception in thread "main" java.lang.ArithmeticException: / by zero\n\tat StackTrace.average(StackTrace.java:9)\n\tat StackTrace.main(StackTrace.java:3)'
    },
    {
      h: '2. try, catch and finally',
      t: 'Put code that might fail inside a try block, and follow it with one or more catch blocks that say which exceptions you handle and how. If no exception occurs, the catch blocks are skipped. If one occurs, Java abandons the rest of the try block immediately and jumps to the first catch whose type matches. After the catch, the program continues normally after the whole try statement.\n\nThe catch parameter, usually named e, is the exception object. e.getMessage() returns its message, and e.printStackTrace() prints the full stack trace, which is useful while debugging. In real applications you log the exception rather than printing it to the user, and show the user a friendly message instead.\n\nA finally block runs whether or not an exception happened, and even if the try or catch block executes return. It is the place for cleanup that must always happen: closing a file, releasing a lock, printing “done”. In modern code, try-with-resources (section 6) handles most closing automatically, but finally is still useful.\n\nHandle an exception only where you can do something sensible: retry, use a default, ask the user again, or report clearly. Catching an exception and doing nothing, an empty catch block, hides bugs and is one of the worst habits in programming. If you cannot handle it, let it propagate.',
      code: 'public class TryCatch {\n    public static void main(String[] args) {\n        String[] inputs = {"12", "abc", "0"};\n        for (String in : inputs) {\n            try {\n                int n = Integer.parseInt(in);\n                System.out.println("100 / " + n + " = " + 100 / n);\n            } catch (NumberFormatException e) {\n                System.out.println("\'" + in + "\' is not a number");\n            } catch (ArithmeticException e) {\n                System.out.println("Cannot divide by zero");\n            } finally {\n                System.out.println("  checked \'" + in + "\'");\n            }\n        }\n        System.out.println("Program continues normally");\n    }\n}',
      out: '100 / 12 = 8\n  checked \'12\'\n\'abc\' is not a number\n  checked \'abc\'\nCannot divide by zero\n  checked \'0\'\nProgram continues normally'
    },
    {
      h: '3. The exception hierarchy and multi-catch',
      t: 'All exceptions are classes in a hierarchy whose root is Throwable. Its two children are Error and Exception. Errors, such as OutOfMemoryError and StackOverflowError, signal serious problems in the JVM itself; programs normally do not catch them. Exception is the parent of everything you handle. RuntimeException, a subclass of Exception, is the parent of the exceptions caused mostly by programming bugs.\n\nA catch block handles its exception type and all of its subclasses. catch (RuntimeException e) catches NullPointerException, ArithmeticException and many others. Because of this, when you have several catch blocks, put the more specific types first. If catch (Exception e) came first, the later blocks could never run, and the compiler reports exception has already been caught.\n\nWhen several unrelated exceptions need the same handling, use multi-catch: catch (NumberFormatException | ArithmeticException e). It avoids duplicated code. The types in a multi-catch cannot be subclasses of each other.\n\nAvoid catching Exception or Throwable broadly in ordinary code. It also catches bugs you did not expect, such as a NullPointerException from a typo, and hides them behind a generic message. Catch the specific exceptions you know how to handle; at the very top of an application, a single broad handler may log anything unexpected.',
      code: 'public class Hierarchy {\n    public static void main(String[] args) {\n        Object[] tests = {"42", null, "x", new int[2]};\n        for (Object t : tests) {\n            try {\n                if (t instanceof int[] arr) {\n                    System.out.println(arr[5]);\n                } else {\n                    String s = (String) t;\n                    System.out.println("length " + s.length() + ", value " + Integer.parseInt(s));\n                }\n            } catch (NumberFormatException | NullPointerException e) {          // multi-catch\n                System.out.println("Bad text input: " + e.getClass().getSimpleName());\n            } catch (RuntimeException e) {                                       // more general, after\n                System.out.println("Other problem: " + e.getClass().getSimpleName());\n            }\n        }\n    }\n}',
      out: 'length 2, value 42\nBad text input: NullPointerException\nBad text input: NumberFormatException\nOther problem: ArrayIndexOutOfBoundsException'
    },
    {
      h: '4. Checked versus unchecked exceptions',
      t: 'Java divides exceptions into two families. Unchecked exceptions are RuntimeException and its subclasses. They usually indicate bugs: a null reference, a bad index, an illegal argument. The compiler does not force you to handle them, because the right fix is to correct the code, not to wrap every line in try-catch.\n\nChecked exceptions are all other subclasses of Exception, such as IOException, FileNotFoundException and SQLException. They describe problems outside the program’s control that a well-written program should expect: a file may be missing, a server may be down. The compiler checks that every checked exception is either caught or declared in the method header with throws. If you call a method that throws IOException without doing either, the code does not compile.\n\nThe throws clause passes responsibility to the caller: static String readConfig(String path) throws IOException says “I may fail with an IOException; whoever calls me must deal with it”. This continues up the call chain until some method catches it. main can also declare throws Exception, which is acceptable in small learning programs but not in real applications.\n\nThis design is debated, and other languages such as Kotlin and C# do not have checked exceptions. In Java you will meet them constantly in file and network code, so you must know the rule: checked = catch or declare.',
      table: [
        ['Kind', 'Extends', 'Compiler forces handling?', 'Typical cause', 'Examples'],
        ['Error', 'Error', 'No', 'JVM or system failure', 'OutOfMemoryError, StackOverflowError'],
        ['Checked', 'Exception (not Runtime)', 'Yes: catch or throws', 'External problems', 'IOException, FileNotFoundException, SQLException'],
        ['Unchecked', 'RuntimeException', 'No', 'Programming bugs, bad arguments', 'NullPointerException, ArithmeticException, IllegalArgumentException']
      ]
    },
    {
      h: '5. throw, throws and custom exceptions',
      t: 'Your own methods should also signal errors with exceptions. Use the throw statement with a new exception object: throw new IllegalArgumentException("Amount must be positive");. Execution of the method stops immediately, exactly as when the JVM throws. Choose the most fitting standard exception: IllegalArgumentException for a bad parameter, IllegalStateException when the object is not in the right state for the call (withdrawing from a closed account), UnsupportedOperationException for operations that are not allowed.\n\nWhen the standard exceptions do not describe a problem precisely, create your own class. class InsufficientFundsException extends Exception { ... } is a checked exception; extend RuntimeException instead for an unchecked one. Give it a constructor that passes a message to super(message), and add fields that carry useful details, such as the amount that was missing.\n\nCustom exceptions make code self-documenting and let callers react to specific problems: catch (InsufficientFundsException e) can offer an overdraft, while other problems are handled differently. Name them with the suffix Exception.\n\nThrow early and catch late. Validate inputs at the start of a method and throw immediately if they are wrong, so the error is reported close to its cause. Catch exceptions at a level that can do something meaningful, often in the user interface or service layer, not deep inside utility code.',
      code: 'class InsufficientFundsException extends Exception {\n    private final double shortBy;\n    InsufficientFundsException(double shortBy) {\n        super("Insufficient funds: short by Rs " + shortBy);\n        this.shortBy = shortBy;\n    }\n    double getShortBy() { return shortBy; }\n}\n\nclass Wallet {\n    private double balance;\n    Wallet(double balance) { this.balance = balance; }\n\n    void pay(double amount) throws InsufficientFundsException {\n        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive: " + amount);\n        if (amount > balance) throw new InsufficientFundsException(amount - balance);\n        balance -= amount;\n    }\n    double getBalance() { return balance; }\n}\n\npublic class Payments {\n    public static void main(String[] args) {\n        Wallet w = new Wallet(500);\n        double[] bills = {200, 450, -10};\n        for (double b : bills) {\n            try {\n                w.pay(b);\n                System.out.println("Paid " + b + ", balance " + w.getBalance());\n            } catch (InsufficientFundsException e) {\n                System.out.println(e.getMessage() + " (add Rs " + e.getShortBy() + ")");\n            } catch (IllegalArgumentException e) {\n                System.out.println("Rejected: " + e.getMessage());\n            }\n        }\n    }\n}',
      out: 'Paid 200.0, balance 300.0\nInsufficient funds: short by Rs 150.0 (add Rs 150.0)\nRejected: Amount must be positive: -10.0'
    },
    {
      h: '6. try-with-resources',
      t: 'Files, network connections, database connections and Scanners are resources: they hold something from the operating system that must be released by calling close(). If an exception happens before close() runs, the resource leaks. Leaks pile up until the program runs out of file handles or connections, a classic bug in servers that run for weeks.\n\nThe old solution was a finally block that called close(), with extra null checks and nested try-catch for close() itself, which was long and error-prone. Java 7 added try-with-resources: declare the resource in parentheses after try, and Java closes it automatically at the end, whether the block finishes normally or with an exception: try (Scanner in = new Scanner(file)) { ... }.\n\nAny class that implements the AutoCloseable interface can be used this way, including your own. You can declare several resources separated by semicolons; they are closed in reverse order. If both the block and close() throw, the block’s exception is reported and the close() exception is attached to it as a suppressed exception, so no information is lost.\n\nMake try-with-resources a reflex whenever you open anything that has a close() method. The example uses a small custom resource so you can see exactly when it is opened and closed, even when an exception occurs.',
      code: 'class Connection implements AutoCloseable {\n    private final String name;\n    Connection(String name) { this.name = name; System.out.println("open " + name); }\n    void send(String msg) {\n        if (msg.isEmpty()) throw new IllegalArgumentException("empty message");\n        System.out.println(name + " <- " + msg);\n    }\n    @Override\n    public void close() { System.out.println("close " + name); }\n}\n\npublic class Resources {\n    public static void main(String[] args) {\n        try (Connection c = new Connection("db")) {\n            c.send("SELECT 1");\n        }\n        try (Connection a = new Connection("A"); Connection b = new Connection("B")) {\n            a.send("hello");\n            b.send("");                   // throws\n        } catch (IllegalArgumentException e) {\n            System.out.println("caught: " + e.getMessage());\n        }\n    }\n}',
      out: 'open db\ndb <- SELECT 1\nclose db\nopen A\nopen B\nA <- hello\nclose B\nclose A\ncaught: empty message'
    },
    {
      h: '7. Defensive programming and assertions',
      t: 'Defensive programming means writing code that protects itself from bad input and impossible states. Validate every value that comes from outside your method: user input, files, network data and parameters of public methods. Check for null, empty Strings, negative quantities, out-of-range indexes and invalid formats, and fail fast with a clear exception message. Objects.requireNonNull(x, "x must not be null") is a one-line null check.\n\nPreconditions are what must be true before a method runs (the amount is positive); postconditions are what the method guarantees afterwards (the balance decreased by exactly the amount); invariants are what is always true of an object (the balance is never negative). Thinking in these terms makes it clear what to check and where.\n\nAssertions check conditions that should be impossible if your own code is correct: assert balance >= 0 : "balance went negative";. They are disabled by default and enabled with java -ea, so they cost nothing in production. Use them for internal sanity checks during development and testing, never to validate user input, because they may be switched off.\n\nAnnotations like @Override are related tools: they let the compiler check your intentions. Others you will meet include @Deprecated, which warns callers that a method should no longer be used, and @FunctionalInterface (Module 12).',
      code: 'import java.util.Objects;\n\npublic class Defensive {\n    public static void main(String[] args) {\n        System.out.println(percentage(45, 60));\n        try {\n            percentage(70, 0);\n        } catch (IllegalArgumentException e) {\n            System.out.println("Error: " + e.getMessage());\n        }\n        try {\n            greet(null);\n        } catch (NullPointerException e) {\n            System.out.println("Error: " + e.getMessage());\n        }\n    }\n\n    static double percentage(int obtained, int total) {\n        if (total <= 0) throw new IllegalArgumentException("total must be positive, was " + total);\n        if (obtained < 0 || obtained > total) throw new IllegalArgumentException("obtained out of range: " + obtained);\n        double p = obtained * 100.0 / total;\n        assert p >= 0 && p <= 100 : "impossible percentage " + p;    // checked with java -ea\n        return p;\n    }\n\n    static String greet(String name) {\n        Objects.requireNonNull(name, "name must not be null");\n        return "Hello " + name;\n    }\n}',
      out: '75.0\nError: total must be positive, was 0\nError: name must not be null'
    },
    {
      h: '8. Testing with JUnit',
      t: 'How do you know your code is correct? By testing it systematically, not by running it once and looking at the output. A unit test calls one method with chosen inputs and checks that the result equals the expected value. A good test suite covers normal cases, boundary cases (0, 1, the largest value, empty input) and error cases (invalid input that must throw an exception).\n\nJUnit is the standard testing framework for Java, used in practically every company. You write test methods annotated with @Test in a separate test class. Inside, assertEquals(expected, actual) checks a value, assertTrue(condition) checks a condition, and assertThrows(SomeException.class, () -> code) checks that code throws the right exception. Your IDE or a build tool such as Maven runs all tests and shows green for pass and red for fail.\n\nTests pay for themselves many times over. When you change code later, running the tests tells you within seconds whether you broke anything. This safety net lets teams improve code confidently, and many companies will not accept code into the main branch unless its tests pass. Some teams write the test first and then the code (test-driven development).\n\nThe example shows what a JUnit 5 test class for the Wallet from section 5 looks like. To run it you need JUnit in your project, which Maven or Gradle adds with one dependency; IntelliJ can add it for you with a quick fix.',
      code: 'import org.junit.jupiter.api.Test;\nimport static org.junit.jupiter.api.Assertions.*;\n\nclass WalletTest {\n\n    @Test\n    void payReducesBalance() throws Exception {\n        Wallet w = new Wallet(500);\n        w.pay(200);\n        assertEquals(300, w.getBalance(), 0.001);\n    }\n\n    @Test\n    void payingMoreThanBalanceThrows() {\n        Wallet w = new Wallet(100);\n        InsufficientFundsException e = assertThrows(InsufficientFundsException.class, () -> w.pay(150));\n        assertEquals(50, e.getShortBy(), 0.001);\n    }\n\n    @Test\n    void negativeAmountIsRejected() {\n        Wallet w = new Wallet(100);\n        assertThrows(IllegalArgumentException.class, () -> w.pay(-1));\n    }\n}',
      compile: false
    }
  ],
  lab: {
    title: 'Hands-on Lab 10: a crash-proof input reader',
    steps: [
      ['Write a method readInt(Scanner in, String prompt, int min, int max) that loops until a valid number is entered.', 'static int readInt(Scanner in, String prompt, int min, int max) {\n    while (true) {\n        System.out.print(prompt);\n        String line = in.nextLine().trim();\n        try {\n            int n = Integer.parseInt(line);\n            if (n >= min && n <= max) return n;\n            System.out.println("Enter a number from " + min + " to " + max);\n        } catch (NumberFormatException e) {\n            System.out.println("\'" + line + "\' is not a whole number");\n        }\n    }\n}', 'Reading whole lines and parsing them avoids both InputMismatchException and the nextInt/nextLine trap from Module 03.'],
      ['Use it to read an age (1–120) and a number of tickets (1–10).', 'try (Scanner in = new Scanner(System.in)) {\n    int age = readInt(in, "Age: ", 1, 120);\n    int tickets = readInt(in, "Tickets: ", 1, 10);\n    System.out.println(age + " " + tickets);\n}', 'try-with-resources closes the Scanner automatically.'],
      ['Create an InvalidCouponException (checked) and a method applyCoupon(String code) that throws it for unknown codes.', 'class InvalidCouponException extends Exception {\n    InvalidCouponException(String code) {\n        super("Unknown coupon: " + code);\n    }\n}', 'Checked, because an unknown coupon is an expected situation the caller must handle.'],
      ['Call applyCoupon in main and handle the exception with a friendly message.', 'try {\n    double discount = applyCoupon("SAVE50");\n} catch (InvalidCouponException e) {\n    System.out.println(e.getMessage() + ". Continuing without discount.");\n}', 'Without the try-catch, the code would not compile: the compiler enforces handling of checked exceptions.'],
      ['Run with assertions enabled to check an internal rule.', '$ java -ea Booking.java', 'Add assert tickets * price >= 0; somewhere sensible and see that it passes. Change it to an impossible condition to see an AssertionError.']
    ]
  },
  examples: [
    {
      title: 'Exception propagation through methods',
      code: 'public class Propagation {\n    public static void main(String[] args) {\n        try {\n            System.out.println(processOrder("5"));\n            System.out.println(processOrder("five"));\n        } catch (NumberFormatException e) {\n            System.out.println("main caught: " + e.getMessage());\n        }\n        System.out.println("main ends normally");\n    }\n\n    static String processOrder(String qtyText) {\n        int qty = parseQuantity(qtyText);\n        return "Order for " + qty + " items";\n    }\n\n    static int parseQuantity(String text) {\n        return Integer.parseInt(text);       // may throw\n    }\n}',
      out: 'Order for 5 items\nmain caught: For input string: "five"\nmain ends normally',
      explanation: 'parseQuantity and processOrder do not catch the exception, so it propagates up through both methods to main, which handles it. The rest of processOrder never runs for "five", but because main caught the exception, the program continues after the try-catch and ends normally.'
    },
    {
      title: 'finally always runs, even with return',
      code: 'public class FinallyDemo {\n    public static void main(String[] args) {\n        System.out.println(check(10));\n        System.out.println(check(-1));\n    }\n\n    static String check(int n) {\n        try {\n            if (n < 0) throw new IllegalArgumentException("negative");\n            return "ok " + n;\n        } catch (IllegalArgumentException e) {\n            return "error " + e.getMessage();\n        } finally {\n            System.out.println("finally for " + n);\n        }\n    }\n}',
      out: 'finally for 10\nok 10\nfinally for -1\nerror negative',
      explanation: 'The return value is computed first, then finally runs, then the method actually returns. That is why "finally for 10" is printed before "ok 10". finally is guaranteed to run for cleanup, even when try or catch returns.'
    }
  ],
  best: [
    'Catch specific exceptions, and only where you can handle them meaningfully.',
    'Never leave a catch block empty; at least log the problem.',
    'Validate inputs early and throw IllegalArgumentException with a clear message.',
    'Use try-with-resources for anything with a close() method.',
    'Create custom exceptions for domain problems callers should react to.',
    'Write unit tests for normal, boundary and error cases.'
  ],
  mistakes: [
    'Catching Exception everywhere and hiding real bugs.',
    'Swallowing exceptions with empty catch blocks.',
    'Putting a general catch before a specific one (unreachable code).',
    'Using exceptions for normal control flow instead of if checks.',
    'Forgetting to close resources, or closing them only on the success path.',
    'Using assert to validate user input (assertions can be disabled).'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write a safe division method that returns an Optional-like result or throws a custom DivisionByZeroException.\n2. Read numbers from the user until a valid list of 5 integers is entered, handling bad input.\n3. Create AgeException (unchecked) thrown when a registration age is below 18 or above 60.\n4. Show with a program that finally runs even when the try block returns.\n5. Write a class that implements AutoCloseable and demonstrate the closing order of two resources.\n6. Write JUnit-style checks (by hand, with if statements) for a method isValidPassword.'
  },
  mini: {
    title: 'Mini project: robust ticket booking',
    objective: 'A booking program that never crashes on bad input.',
    requirements: [
      'Custom exceptions SeatUnavailableException (checked) and InvalidSeatException (unchecked).',
      'A safe input method that re-asks on invalid numbers.',
      'All Scanners and other resources in try-with-resources.',
      'A test class (JUnit if available, or manual checks) covering successful booking, double booking and invalid seats.'
    ],
    deliverable: 'BookingSystem project with tests and a README listing every error the program handles.'
  },
  takeaways: [
    'Exceptions signal problems that cannot be silently ignored; read stack traces from the top.',
    'try-catch-finally handles errors and guarantees cleanup.',
    'Checked exceptions must be caught or declared; unchecked ones usually mean bugs.',
    'throw for your own errors; custom exceptions describe domain problems.',
    'try-with-resources closes resources; validation, assertions and JUnit tests make code reliable.'
  ],
  quickRef: [
    'try { } catch (SpecificException e) { } finally { }',
    'catch (A | B e)   // multi-catch',
    'throw new IllegalArgumentException("msg");',
    'void m() throws IOException   // checked: catch or declare',
    'try (Scanner in = new Scanner(System.in)) { }'
  ],
  refs: [
    ['Exceptions (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html'],
    ['The try-with-resources statement', 'https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html'],
    ['Unchecked exceptions: the controversy', 'https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html'],
    ['JUnit 5 user guide', 'https://junit.org/junit5/docs/current/user-guide/'],
    ['Programming with assertions', 'https://docs.oracle.com/javase/8/docs/technotes/guides/language/assert.html']
  ],
  quiz: [
    ['Which exception does Integer.parseInt("12a") throw?', ['ArithmeticException', 'NumberFormatException', 'NullPointerException', 'IOException'], 1, 'parseInt throws NumberFormatException for text that is not a valid integer.'],
    ['Which of these is a checked exception?', ['NullPointerException', 'ArithmeticException', 'IOException', 'ArrayIndexOutOfBoundsException'], 2, 'IOException extends Exception but not RuntimeException, so it is checked.'],
    ['When does a finally block run?', ['Only when an exception occurs', 'Only when no exception occurs', 'Always after try and any catch', 'Never if try has return'], 2, 'finally runs in every case, which makes it suitable for cleanup.'],
    ['What does try-with-resources do?', ['Retries failed code', 'Closes the declared resources automatically', 'Catches all exceptions', 'Makes code faster'], 1, 'Resources implementing AutoCloseable are closed at the end of the block.'],
    ['Why must catch (Exception e) come after catch (IOException e)?', ['Alphabetical order', 'A general catch first would make the specific one unreachable', 'IOException is an Error', 'It does not matter'], 1, 'Java matches the first compatible catch; the compiler rejects unreachable catches.']
  ],

  skills: ['Read stack traces', 'Handle exceptions', 'Design custom exceptions', 'Manage resources safely', 'Write unit tests'],
  prereq: ['Module 09: inheritance (exceptions are a class hierarchy)', 'Module 06: methods and the call stack'],
  analogy: 'An exception is like a fire alarm in an office. When smoke is detected (an error), normal work stops and the alarm goes up the building until someone trained responds (a catch block). If nobody responds, the whole building is evacuated (the program ends). finally is the rule that the last person out always switches off the lights, fire or no fire.',
  why: 'Production systems face bad input and failing services every day. Exception handling, resource management and testing decide whether an app shows a helpful message or crashes and loses data. Checked versus unchecked, finally, custom exceptions and try-with-resources are standard interview questions.',
  workflow: {
    title: 'Handling an error the professional way',
    nodes: [
      ['detect', 'Detect', 'Validate or let Java detect', 'Input or state', 'Problem found', 'Check inputs at the start of methods; Java itself detects things like division by zero.'],
      ['signal', 'Signal', 'throw a fitting exception', 'Problem', 'Exception object', 'Use a standard exception or a custom one with a clear message and useful fields.'],
      ['propagate', 'Propagate', 'Let it travel up', 'Exception', 'Reaches a capable caller', 'Do not catch where you cannot help; declare checked exceptions with throws.'],
      ['handle', 'Handle', 'catch where it makes sense', 'Exception', 'Recovery or message', 'Retry, use a default, ask again, or show a friendly message and log details.'],
      ['clean', 'Clean up', 'Release resources', 'Open resources', 'Nothing leaked', 'try-with-resources or finally guarantees files and connections are closed.'],
      ['test', 'Test it', 'Error cases in tests', 'Code', 'Proven robustness', 'Write tests that expect the exceptions with assertThrows.']
    ],
    explanation: 'Detect early, signal with a meaningful exception, let it propagate to code that can handle it, recover or report, always clean up, and test the error paths as carefully as the normal ones.'
  },
  caseStudy: {
    title: 'The server that ran out of connections',
    problem: 'A college results website became unreachable every few days during result season and had to be restarted.',
    data: 'Logs showed “Too many connections” from the database; the code opened a database connection per request and closed it only at the end of the success path.',
    steps: ['Requests with bad roll numbers threw exceptions before close() ran.', 'Each failed request leaked one connection.', 'The team rewrote data access with try-with-resources.', 'They added a test that runs 1,000 failing requests and checks that the connection count stays flat.'],
    result: 'The site stayed up through the whole result season without restarts.',
    limitations: 'Real systems also use connection pools; the leak pattern and the fix are the same.'
  },
  exercises: [
    { title: 'Which catch runs?', type: 'Short answer', objective: 'Follow catch matching.', problem: 'try { int[] a = new int[2]; a[3] = 1; } catch (ArithmeticException e) { System.out.print("A"); } catch (RuntimeException e) { System.out.print("R"); } finally { System.out.print("F"); } What is printed?', accept: ['RF'], verify: 'public class Main { public static void main(String[] x) { try { int[] a = new int[2]; a[3] = 1; } catch (ArithmeticException e) { System.out.print("A"); } catch (RuntimeException e) { System.out.print("R"); } finally { System.out.print("F"); } } }', hints: ['ArrayIndexOutOfBoundsException is a RuntimeException.'], solution: ['The ArithmeticException catch does not match.', 'RuntimeException matches, then finally runs.'], explanation: 'A catch handles its type and all subclasses.' },
    { title: 'Checked or unchecked?', objective: 'Classify exceptions.', problem: 'Which exception must be caught or declared with throws?', options: ['IllegalArgumentException', 'FileNotFoundException', 'NullPointerException', 'ClassCastException'], answer: 1, hints: ['Which one does not extend RuntimeException?'], solution: ['FileNotFoundException extends IOException, a checked exception.'], explanation: 'The others are unchecked RuntimeExceptions.' },
    { title: 'finally and return', type: 'Short answer', objective: 'Understand finally timing.', problem: 'static int f() { try { return 1; } finally { System.out.print("X"); } } What does System.out.print(f()); print?', accept: ['X1'], verify: 'public class Main { static int f() { try { return 1; } finally { System.out.print("X"); } } public static void main(String[] a) { System.out.print(f()); } }', hints: ['finally runs before the method returns.'], solution: ['f() prints X in finally, then returns 1.', 'Then print(1) runs.'], explanation: 'finally runs before control leaves the method.' },
    { title: 'Resource close order', type: 'Short answer', objective: 'Know try-with-resources order.', problem: 'try (R a = new R("1"); R b = new R("2")) { } where close() prints the name. In what order are they closed? Answer like 1 2 or 2 1.', accept: ['2 1', '21'], hints: ['Resources close in reverse order of opening.'], solution: ['b was opened last, so it is closed first: 2 then 1.'], explanation: 'Reverse order matters when one resource depends on another.' }
  ],
  checks: [
    ['What is the root class of all exceptions and errors?', ['Exception', 'Throwable', 'Error', 'RuntimeException'], 1, 'Throwable is the parent of Error and Exception.'],
    ['Which statement best describes unchecked exceptions?', ['They never happen', 'The compiler does not force you to handle them; they usually indicate bugs', 'They must be declared with throws', 'They are Errors'], 1, 'RuntimeExceptions point to bugs to fix rather than conditions to catch.'],
    ['Why should you not use assert to check user input?', ['assert is slow', 'Assertions can be disabled at run time', 'assert only works on numbers', 'It is a compile error'], 1, 'Assertions are off unless the JVM runs with -ea.']
  ],
  cheat: ['try · catch (specific first) · finally', 'checked: catch or throws · unchecked: fix the bug', 'throw new XxxException("msg")', 'try (resource) { } · assert cond : msg · @Test assertEquals'],
  next: 'Module 11 moves from arrays to the Collections Framework: ArrayList, LinkedList, HashMap, HashSet, generics, records and Comparators.'
};
