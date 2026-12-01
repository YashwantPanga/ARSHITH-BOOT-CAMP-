export default {
  n: 1,
  title: 'Java Foundations: How Your Code Runs',
  description: 'What a computer actually executes, compilers and interpreters, the JDK, JRE and JVM, bytecode and the JIT, writing, compiling and running your first program, the anatomy of a Java file, comments, and the three kinds of errors every programmer meets.',
  intro: 'Java is one of the most widely used programming languages in the world. It runs banking systems, Android apps, e-commerce back ends, big data tools and the servers behind many of the apps on your phone. Companies such as Infosys, TCS, Amazon, Flipkart and Google hire Java developers every year, and Java questions appear in almost every campus placement test.\n\nBefore you write serious programs, you need a clear picture of what happens when you press Run. A computer only understands machine language, a long list of very simple numbered instructions. Java takes a smart middle path: your code is translated once into bytecode, and a program called the Java Virtual Machine (JVM) runs that bytecode on any computer. This is why Java’s famous promise is “write once, run anywhere”.\n\nIn this module you will learn how a program travels from the text you type to instructions the processor runs, install the tools, write and run your first program, understand every word in it, and learn how to read the error messages Java gives you. Keep a notebook beside you: the ideas here come back in every later module.',
  objectives: [
    'Explain what machine language is and why we need high-level languages.',
    'Describe the difference between a compiler and an interpreter, and where Java fits.',
    'Explain the roles of the JDK, JRE, JVM, bytecode and the JIT compiler.',
    'Write, compile and run a Java program from the terminal and from an IDE.',
    'Identify every part of a basic Java program: class, main method, statements and comments.',
    'Recognize compile-time, run-time and logic errors and fix simple ones.'
  ],
  terms: [
    ['Program', 'A list of instructions that tells a computer exactly what to do, step by step.'],
    ['Machine language', 'The binary instructions a CPU executes directly. Each CPU family has its own machine language.'],
    ['High-level language', 'A language close to human thinking (Java, Python, C#) that must be translated before a CPU can run it.'],
    ['Compiler', 'A program that translates a whole source file into another language in one go before it runs. javac is Java’s compiler.'],
    ['Interpreter', 'A program that reads instructions one at a time and carries each out immediately.'],
    ['Bytecode', 'The compact, platform-independent instruction set that javac produces, stored in .class files.'],
    ['JVM', 'Java Virtual Machine: the program that loads bytecode, checks it and runs it on the real computer.'],
    ['JRE', 'Java Runtime Environment: the JVM plus the standard library, enough to run Java programs.'],
    ['JDK', 'Java Development Kit: the JRE plus developer tools such as javac, jshell and javadoc. You install the JDK.'],
    ['JIT compiler', 'Just-In-Time compiler inside the JVM that turns frequently used bytecode into fast machine code while the program runs.'],
    ['Source file', 'The .java text file you write. Its public class name must match the file name.'],
    ['IDE', 'Integrated Development Environment such as IntelliJ IDEA, Eclipse or VS Code, which combines an editor, compiler and debugger.']
  ],
  diagramTitle: 'From your code to the CPU',
  ascii: '  Hello.java  (source code you write)\n        |\n        |  javac Hello.java      <- compile once\n        v\n  Hello.class (bytecode: same file for every OS)\n        |\n        |  java Hello            <- run anywhere\n        v\n  +----------------------------------------+\n  |  JVM: class loader -> bytecode verifier |\n  |       -> interpreter + JIT compiler     |\n  +----------------------------------------+\n     |               |               |\n  Windows CPU     Linux CPU       macOS CPU',
  diagramExplain: 'You write source code once. javac checks it and turns it into bytecode. On each computer, the JVM loads the bytecode, verifies that it is safe, interprets it, and compiles the busiest parts into native machine code with the JIT. The same .class file runs on Windows, Linux and macOS.',
  sections: [
    {
      h: '1. What a computer really understands',
      t: 'At the lowest level, a computer’s processor (the CPU) can do only very simple things: add two numbers, compare two numbers, copy a value from one memory location to another, or jump to a different instruction. Each of these is a machine-language instruction, stored in memory as a pattern of 0s and 1s. A program is simply a long list of such instructions, and the CPU runs them one after another, billions of times every second.\n\nThink of the CPU as a very fast but very literal cook. It can follow a recipe perfectly, but only if each step is tiny and exact: “take 2 spoons of sugar”, “stir 10 times”. It cannot understand “make it tasty”. Machine language is that recipe written in the cook’s private code. Writing a whole banking app in 0s and 1s would take years and be full of mistakes.\n\nThat is why we use high-level languages such as Java. A single Java line like total = price * quantity; becomes several machine instructions: load price, load quantity, multiply, store the result. A translator program does this conversion for us, so we can think about the problem instead of the hardware.\n\nThere is one more problem. Every CPU family (Intel and AMD x86, ARM in phones and new laptops) has its own machine language. A program translated for one family does not run on another. Java solves this in an elegant way, which you will see in the next two sections.'
    },
    {
      h: '2. Compilers and interpreters',
      t: 'There are two classic ways to translate a high-level program. A compiler translates the whole program in one go, before it runs, and saves the result. Later you can run the translated program many times without translating again. C and C++ work this way. An interpreter reads the program one instruction at a time, works out what it means and does it immediately. Early versions of Python and JavaScript worked this way.\n\nAn everyday comparison: a compiler is like translating a full English novel into Hindi and printing the Hindi book. Readers then read the Hindi book quickly, again and again. An interpreter is like a person standing beside you, translating each English sentence aloud as you read. It starts faster, but every reading needs the translator again.\n\nCompiled programs usually run faster, and many mistakes are found before the program ever runs. Interpreted programs are easier to move between computers, because the interpreter, not the program, deals with the hardware. Each approach has a trade-off.\n\nJava uses both ideas. First, the Java compiler (javac) translates your source code into bytecode. Then the JVM interprets that bytecode and, for code that runs often, compiles it into real machine code while the program is running. You get early error checking from the compiler, portability from the JVM, and speed from the JIT.',
      table: [
        ['Approach', 'When translation happens', 'Strength', 'Example'],
        ['Compiler', 'Once, before running', 'Fast execution, early error checking', 'C, C++, Go'],
        ['Interpreter', 'Line by line, while running', 'Portable, quick to start', 'Early Python, shell scripts'],
        ['Java (both)', 'javac to bytecode, then JVM + JIT', 'Portable and fast', 'Java, Kotlin, Scala']
      ]
    },
    {
      h: '3. The JDK, JRE, JVM and bytecode',
      t: 'Bytecode is the heart of Java’s portability. It is the machine language of an imaginary computer, the Java Virtual Machine. Because no real CPU runs bytecode directly, every operating system gets its own JVM, written once by Oracle and other vendors. Your Hello.class file stays exactly the same; only the JVM underneath changes. This is the meaning of “write once, run anywhere”.\n\nThe JVM is more than a translator. Its class loader finds and loads .class files when they are needed. Its bytecode verifier checks that the code does not break Java’s safety rules, for example by reading memory it does not own. The interpreter starts running instructions immediately, and the JIT (Just-In-Time) compiler watches which methods run often and compiles them into native machine code for speed. The JVM also manages memory for you with a garbage collector, which frees objects you no longer use.\n\nThe three names you will hear are nested like boxes. The JVM runs bytecode. The JRE (Java Runtime Environment) is the JVM plus the standard library of ready-made classes such as String, Math and ArrayList. The JDK (Java Development Kit) is the JRE plus tools for developers: javac (compiler), java (launcher), jshell (an interactive console), javadoc (documentation generator) and jar (packaging). As a learner you always install the JDK.\n\nUse a Long-Term Support (LTS) version, such as Java 17, 21 or 25. Companies stay on LTS versions for years, and everything in this course works on Java 17 or newer. After installing, run java -version and javac -version in a terminal to check that both tools are on your PATH.',
      table: [
        ['Tool', 'Contains', 'You need it to'],
        ['JVM', 'Class loader, verifier, interpreter, JIT, garbage collector', 'Run bytecode'],
        ['JRE', 'JVM + standard library', 'Run Java programs'],
        ['JDK', 'JRE + javac, java, jshell, javadoc, jar', 'Write and build Java programs']
      ]
    },
    {
      h: '4. Your first Java program',
      t: 'Every Java program lives inside a class, and execution always starts at a special method called main. Create a folder called java-practice, open a plain text editor or your IDE, and type the program below exactly as shown. Save it as Hello.java. Capital letters matter: Java is case-sensitive, so hello, Hello and HELLO are three different names.\n\nThe file name must match the public class name. Because the class is called Hello, the file must be Hello.java. If you name it hello.java or Program.java, javac stops with an error. This rule helps Java find classes quickly in large projects with thousands of files.\n\nTo compile, open a terminal in that folder and type javac Hello.java. If there are no mistakes, javac prints nothing and creates Hello.class. To run, type java Hello (no .class at the end). The JVM loads Hello.class, finds main and runs its statements in order.\n\nSince Java 11 you can also run a single-file program directly with java Hello.java. The launcher compiles it in memory and runs it, which is handy for small experiments. For real projects with many files, you compile first or let an IDE or a build tool such as Maven do it.',
      code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeLekho!");\n        System.out.println("Java runs on the JVM.");\n    }\n}',
      out: 'Hello, CodeLekho!\nJava runs on the JVM.'
    },
    {
      h: '5. Anatomy of a Java program',
      t: 'Let us read the first program word by word, because these words appear in every Java program you will ever write. public class Hello declares a class named Hello. A class is a container for code; for now, think of it as the box that holds your program. public means other code is allowed to use it. The curly braces { } mark where the class starts and ends.\n\npublic static void main(String[] args) is the entry point, the first thing the JVM runs. public lets the JVM call it from outside. static means it belongs to the class itself, so Java can run it without creating an object first. void means it returns no value. main is the fixed name the JVM looks for. String[] args holds any command-line arguments, which you will use in a later module.\n\nInside main are statements. System.out.println("Hello, CodeLekho!"); prints text and then moves to a new line. System is a built-in class, out is its standard output stream (your screen), and println is a method that prints a line. Each statement ends with a semicolon, just as each sentence in English ends with a full stop. Text in double quotes is a string literal and is printed exactly as written.\n\nIndentation (the spaces at the start of lines) does not change how Java runs, unlike Python. But professional Java code is always indented by four spaces per level, so you can see at a glance which statements belong to which block. IDEs do this automatically when you press Ctrl+Alt+L in IntelliJ or Shift+Alt+F in VS Code.',
      table: [
        ['Part', 'Meaning'],
        ['public class Hello { ... }', 'A class named Hello; the file must be Hello.java'],
        ['public static void main(String[] args)', 'The entry point the JVM calls first'],
        ['System.out.println(...)', 'Print a value followed by a new line'],
        ['System.out.print(...)', 'Print without moving to a new line'],
        [';', 'Ends every statement'],
        ['{ }', 'Group statements into a block']
      ]
    },
    {
      h: '6. Comments and readable code',
      t: 'Comments are notes for humans. The compiler ignores them completely, so they never change how a program runs. Java has three kinds. A single-line comment starts with // and runs to the end of the line. A multi-line comment starts with /* and ends with */. A documentation comment starts with /** and is read by the javadoc tool to build HTML documentation for your classes and methods.\n\nGood comments explain why, not what. The code already says what it does. Writing // add 1 to count above count = count + 1; adds nothing. Writing // the first row of the file is a header, so start from row 1 tells the next reader something they could not guess. In companies, code is read far more often than it is written, usually by people who never met the original author.\n\nReadable code also means meaningful names. totalMarks is better than t, and isEligible is better than flag. Java convention uses camelCase for variables and methods (studentName, calculateTotal), PascalCase for classes (StudentRecord), and UPPER_SNAKE_CASE for constants (MAX_STUDENTS). Following these conventions makes your code look professional in interviews and code reviews.\n\nThe example shows all three comment styles. Notice that the println with a comment at the end still runs normally, because only the text after // is ignored.',
      code: '/**\n * Prints a short welcome message.\n * This is a documentation comment, read by javadoc.\n */\npublic class Welcome {\n    public static void main(String[] args) {\n        // single-line comment: explains the next line\n        System.out.print("Welcome ");      // print stays on the same line\n        System.out.println("to Java!");     // println ends the line\n        /* multi-line comment:\n           the next line is ignored by the compiler\n        System.out.println("never printed"); */\n        System.out.println("Comments never run.");\n    }\n}',
      out: 'Welcome to Java!\nComments never run.'
    },
    {
      h: '7. Three kinds of errors',
      t: 'Every programmer makes mistakes. Professionals are simply good at finding and fixing them. Java mistakes fall into three groups. Compile-time errors (syntax errors) are found by javac before the program runs: a missing semicolon, a misspelled keyword, a missing closing brace, or using a variable that was never declared. The compiler prints the file name, the line number and a short message.\n\nRead the first error message carefully and fix it first. One missing brace can produce ten confusing messages below it, and they often disappear once the first problem is fixed. For example, Hello.java:3: error: \';\' expected tells you that line 3 is missing a semicolon. The caret (^) under the line points to where javac got confused.\n\nRun-time errors happen while the program is running. The code is valid Java, but something impossible happens, such as dividing an integer by zero or reading past the end of an array. Java reports these as exceptions, for example java.lang.ArithmeticException: / by zero, followed by a stack trace that shows the line where it happened. You will learn to handle exceptions in Module 10.\n\nLogic errors are the hardest. The program compiles and runs without crashing, but gives the wrong answer, for example using + where you meant * or calculating an average with the wrong count. Java cannot detect these for you. You find them by testing with inputs whose correct answers you already know, printing intermediate values, and using the debugger in your IDE.',
      table: [
        ['Error type', 'Found by', 'Example', 'Typical message'],
        ['Compile-time', 'javac, before running', 'Missing semicolon', 'error: \';\' expected'],
        ['Run-time', 'The JVM, while running', 'Integer divided by zero', 'ArithmeticException: / by zero'],
        ['Logic', 'You, by testing', 'Average divided by the wrong count', 'No message, just a wrong answer']
      ]
    },
    {
      h: '8. Tools: terminal, jshell and IDEs',
      t: 'You can write Java with nothing more than a text editor and the terminal, and every developer should be able to do this. It teaches you exactly what javac and java do, and it is how programs are built on servers where there is no graphical IDE. Practise the cycle: edit, save, javac, java, read the output, repeat.\n\njshell, included in the JDK, is an interactive console. Type jshell in a terminal and you can enter Java expressions and see results immediately, without writing a class or main method. Type 7 / 2 and it shows 3; type Math.sqrt(144) and it shows 12.0. It is perfect for testing a small idea in seconds. Type /exit to leave.\n\nFor bigger programs, an IDE saves hours. IntelliJ IDEA Community Edition is free and is the most popular Java IDE in industry. Eclipse and VS Code with the Java extensions are also widely used. An IDE underlines errors as you type, suggests completions, formats code, runs programs with one click, and includes a debugger that lets you pause a program and inspect every variable.\n\nA good habit for this course: type every example yourself rather than copying it. Typing builds muscle memory for Java syntax, and the small mistakes you make while typing teach you how to read error messages.',
      code: '$ jshell\njshell> 7 / 2\n$1 ==> 3\njshell> 7.0 / 2\n$2 ==> 3.5\njshell> Math.sqrt(144)\n$3 ==> 12.0\njshell> "Java".length()\n$4 ==> 4\njshell> /exit',
      lang: 'bash'
    }
  ],
  lab: {
    title: 'Hands-on Lab 01: install, compile, run and break things',
    steps: [
      ['Install a JDK (17 or newer) and check that both tools work.', '$ java -version\n$ javac -version', 'Both commands should print a version number. If javac is “not recognized”, add the JDK’s bin folder to your PATH and open a new terminal.'],
      ['Create Hello.java, compile it and look at the files in the folder.', '$ mkdir java-practice\n$ cd java-practice\n$ javac Hello.java\n$ dir      (Windows)   or   ls   (macOS/Linux)', 'You now see Hello.java (your source) and Hello.class (bytecode produced by javac).'],
      ['Run the program with the java launcher.', '$ java Hello', 'Do not add .class. The JVM finds Hello.class, loads it and calls main.'],
      ['Break it on purpose: remove one semicolon, compile again and read the message.', 'System.out.println("Hello, CodeLekho!")', 'javac reports the file, the line number and \';\' expected. Put the semicolon back and compile again.'],
      ['Change the file name to hello.java (lower case h) and compile.', '$ javac hello.java', 'javac complains that class Hello is public and should be declared in a file named Hello.java. Rename it back.'],
      ['Open jshell and try five expressions.', '$ jshell\njshell> 10 + 5 * 2\njshell> 10 / 3\njshell> 10 % 3\njshell> "Code" + "Lekho"\njshell> /exit', 'Predict each answer before pressing Enter. 10 / 3 gives 3, not 3.33, because both numbers are integers. You will see why in Module 02.']
    ]
  },
  examples: [
    {
      title: 'A program with several print statements',
      code: 'public class ProfileCard {\n    public static void main(String[] args) {\n        System.out.println("+--------------------+");\n        System.out.println("|  Student Profile   |");\n        System.out.println("+--------------------+");\n        System.out.print("Name: ");\n        System.out.println("Asha Rao");\n        System.out.print("Course: ");\n        System.out.println("Java Programming");\n        System.out.println("Modules: " + 15);\n    }\n}',
      out: '+--------------------+\n|  Student Profile   |\n+--------------------+\nName: Asha Rao\nCourse: Java Programming\nModules: 15',
      explanation: 'print keeps the cursor on the same line, so "Name: " and "Asha Rao" appear together. println moves to a new line afterwards. The + joins text and a number into one string.'
    },
    {
      title: 'Seeing a run-time error',
      code: 'public class Crash {\n    public static void main(String[] args) {\n        System.out.println("Before the division");\n        int students = 0;\n        int pizzas = 12;\n        System.out.println(pizzas / students);\n        System.out.println("This line never runs");\n    }\n}',
      out: 'Before the division\nException in thread "main" java.lang.ArithmeticException: / by zero\n\tat Crash.main(Crash.java:6)',
      explanation: 'The program compiles because the code is valid Java. While running, dividing an integer by zero is impossible, so the JVM throws an ArithmeticException and stops. The stack trace names the class, method and line number (Crash.java:6), which is exactly where you look first.'
    }
  ],
  best: [
    'Install an LTS JDK (17, 21 or 25) and check it with java -version and javac -version.',
    'Keep the public class name and the file name identical, including capital letters.',
    'Indent with four spaces per level and let your IDE format the code.',
    'Read the first compiler error first and fix one error at a time.',
    'Write comments that explain why, and choose meaningful camelCase names.',
    'Type examples yourself instead of copying them; it builds Java muscle memory.'
  ],
  mistakes: [
    'Saving the file with a different name from the public class (hello.java for class Hello).',
    'Running java Hello.class instead of java Hello.',
    'Forgetting semicolons or the closing brace of the class.',
    'Writing system.out.println with a small s: Java is case-sensitive.',
    'Installing only a JRE and then wondering why javac is missing.',
    'Ignoring compiler warnings and the line number in error messages.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write a program that prints your name, college and city on three separate lines.\n2. Print a 5-line triangle of stars using five println statements (*, **, ***, ****, *****).\n3. Use print and println together to print "Java is fun" on one line using three statements.\n4. Remove the closing brace of main in a working program. Write down the exact compiler message.\n5. In jshell, find the results of 17 / 5, 17 % 5, 17.0 / 5 and explain the difference.\n6. Explain in your own words why one .class file can run on Windows and on Linux.'
  },
  mini: {
    title: 'Mini project: your digital visiting card',
    objective: 'Write a Java program that prints a neat, boxed visiting card with your details.',
    requirements: [
      'Print a border made of + - and | characters.',
      'Show at least five lines: name, role, email, phone and one skill.',
      'Use both print and println at least once.',
      'Add a documentation comment above the class and two single-line comments.'
    ],
    deliverable: 'VisitingCard.java that compiles without warnings, plus a screenshot of the output in your terminal.'
  },
  takeaways: [
    'CPUs run machine language; Java code is compiled to bytecode and run by the JVM.',
    'javac compiles .java into .class bytecode; java runs it on any operating system with a JVM.',
    'JVM ⊂ JRE ⊂ JDK. Developers install the JDK.',
    'Every program needs a class and a public static void main(String[] args) method.',
    'Errors are compile-time, run-time (exceptions) or logic errors; read messages from the first line.'
  ],
  quickRef: [
    'javac Hello.java   → creates Hello.class',
    'java Hello         → runs main in Hello',
    'java Hello.java    → compile and run a single file (Java 11+)',
    'System.out.println(x) · System.out.print(x)',
    '// line comment · /* block */ · /** javadoc */'
  ],
  refs: [
    ['Learn Java (dev.java, by Oracle)', 'https://dev.java/learn/'],
    ['Getting started with Java (dev.java)', 'https://dev.java/learn/getting-started/'],
    ['The Java Tutorials: Getting Started', 'https://docs.oracle.com/javase/tutorial/getStarted/index.html'],
    ['JShell user guide', 'https://docs.oracle.com/en/java/javase/21/jshell/introduction-jshell.html'],
    ['IntelliJ IDEA Community Edition', 'https://www.jetbrains.com/idea/download/']
  ],
  quiz: [
    ['What does javac produce from Hello.java?', ['Hello.exe', 'Hello.class containing bytecode', 'Hello.jar', 'Machine code for the current CPU only'], 1, 'javac compiles source code into platform-independent bytecode stored in Hello.class.'],
    ['Which package should a developer install to write and compile Java?', ['JVM only', 'JRE', 'JDK', 'JIT'], 2, 'The JDK contains the JRE plus javac and the other developer tools.'],
    ['Which method does the JVM call first?', ['start()', 'run()', 'public static void main(String[] args)', 'init()'], 2, 'main with exactly this signature is the entry point of a Java application.'],
    ['A program compiles and runs but prints the wrong total. What kind of error is this?', ['Compile-time error', 'Run-time error', 'Logic error', 'Syntax error'], 2, 'Logic errors produce wrong results without any message from Java.'],
    ['What does the JIT compiler do?', ['Checks spelling in comments', 'Compiles frequently used bytecode into native machine code while the program runs', 'Converts .java files into .class files', 'Deletes unused objects'], 1, 'The Just-In-Time compiler speeds up hot code at run time; javac handles .java to .class.']
  ],

  skills: ['Set up the JDK and an IDE', 'Compile and run Java programs', 'Read Java program structure', 'Diagnose compiler and run-time errors'],
  prereq: ['No programming experience needed', 'Basic computer use: files, folders and a terminal'],
  analogy: 'Java bytecode is like a movie with subtitles prepared once in a universal format. Every cinema hall (operating system) has its own projector (JVM) that knows how to play that format on its own screen. The film maker (you) makes one copy, and it plays everywhere.',
  why: 'Every later topic, from loops to threads, builds on knowing how a Java file is structured, compiled and run. Developers who can read compiler messages and stack traces fix problems in minutes instead of hours, and interviewers often start with JDK vs JRE vs JVM.',
  workflow: {
    title: 'The Java build-and-run cycle',
    nodes: [
      ['write', 'Write', 'Type source code', 'Your idea', 'Hello.java', 'Write the class and main method in an editor or IDE. Save the file with the same name as the public class.'],
      ['compile', 'Compile', 'javac checks and translates', 'Hello.java', 'Hello.class', 'javac checks syntax and types. If it finds a mistake it prints file, line and message; otherwise it writes bytecode.'],
      ['load', 'Load & verify', 'Class loader and verifier', 'Hello.class', 'Trusted bytecode', 'The JVM loads the class and the verifier checks that the bytecode follows Java’s safety rules.'],
      ['execute', 'Execute', 'Interpreter + JIT', 'Bytecode', 'Machine instructions', 'The interpreter starts running immediately; the JIT compiles hot methods to native code for speed.'],
      ['output', 'Output', 'See the result', 'Running program', 'Text on screen', 'println writes to standard output. Exceptions print a stack trace with the failing line.'],
      ['fix', 'Test & fix', 'Compare with what you expected', 'Output and errors', 'Correct program', 'Check the result against an answer you know. Fix errors one at a time and repeat the cycle.']
    ],
    explanation: 'Write, compile, load, execute, check the output and fix. You will repeat this loop thousands of times; IDEs simply make each turn faster.'
  },
  caseStudy: {
    title: 'One codebase, three operating systems',
    problem: 'A small startup built an attendance app for colleges. The office used Windows laptops, the server ran Linux, and the founder used a MacBook.',
    data: 'One Java code base, compiled once into .class files packaged as a JAR.',
    steps: ['The team developed and tested on Windows with IntelliJ IDEA.', 'They built one JAR file with Maven.', 'The same JAR ran on the Linux server with java -jar attendance.jar.', 'The founder ran the same JAR on macOS for demos.'],
    result: 'No separate builds were needed for each operating system, saving time and avoiding “works on my machine” bugs.',
    limitations: 'Portability depends on avoiding OS-specific code such as hard-coded C:\\ paths; Module 14 shows portable file paths.'
  },
  exercises: [
    { title: 'Name the file', type: 'Short answer', objective: 'Know the file-name rule.', problem: 'A program starts with public class MarksCalculator. What must the source file be called? Type the full file name.', accept: ['MarksCalculator.java'], hints: ['It must match the public class name exactly.', 'Do not forget the extension.'], solution: ['The public class is MarksCalculator.', 'So the file is MarksCalculator.java.'], explanation: 'javac refuses to compile a public class stored in a file with a different name.' },
    { title: 'Which tool does what?', objective: 'Separate JDK, JRE and JVM.', problem: 'Which component turns bytecode into native machine code while the program is running?', options: ['javac', 'The JIT compiler inside the JVM', 'javadoc', 'The class file'], answer: 1, hints: ['It works at run time, not before.'], solution: ['javac works before running and produces bytecode.', 'The JIT compiler works during execution.'], explanation: 'The JIT is why long-running Java programs become faster after warming up.' },
    { title: 'Predict the output', type: 'Short answer', objective: 'Understand print versus println.', problem: 'What single line does this print?\nSystem.out.print("Code");\nSystem.out.print("Lekho");\nSystem.out.println("!");', accept: ['CodeLekho!'], verify: 'public class Main { public static void main(String[] a) { System.out.print("Code"); System.out.print("Lekho"); System.out.println("!"); } }', hints: ['print does not move to a new line.'], solution: ['"Code" and "Lekho" stay on one line.', 'println adds "!" and then ends the line.'], explanation: 'The output is CodeLekho! on one line.' },
    { title: 'Classify the error', objective: 'Recognize error types.', problem: 'int x = 10 / 0; compiles, but the program stops with java.lang.ArithmeticException when it runs. What kind of error is it?', options: ['Compile-time error', 'Run-time error', 'Logic error', 'Not an error'], answer: 1, hints: ['It compiled successfully.', 'It failed while running.'], solution: ['The syntax is valid, so javac is happy.', 'The JVM fails during execution, so it is a run-time error.'], explanation: 'Run-time errors in Java are reported as exceptions with a stack trace.' },
    { title: 'Count the statements', objective: 'Read program structure.', problem: 'How many lines of output does a main method with three println calls and two print calls (in the order print, println, print, println, println) produce?', answer: 3, hints: ['Only println ends a line.', 'Track where the cursor is after each call.'], solution: ['print + println → line 1.', 'print + println → line 2.', 'println → line 3.'], explanation: 'Three println calls end three lines; the print calls join the line that follows them.' }
  ],
  checks: [
    ['What does “write once, run anywhere” mean in Java?', ['Java code never has bugs', 'The same bytecode runs on any system that has a JVM', 'Java programs do not need to be compiled', 'Java only runs on Windows'], 1, 'Bytecode is platform-independent; each OS has its own JVM.'],
    ['Which command runs the compiled class Hello?', ['javac Hello', 'java Hello', 'run Hello.class', 'java Hello.class'], 1, 'The java launcher takes the class name without the .class extension.'],
    ['Which comment style is used to generate documentation?', ['// comment', '/* comment */', '/** comment */', '# comment'], 2, 'javadoc reads /** ... */ comments to build HTML documentation.']
  ],
  cheat: ['JDK = JRE + tools · JRE = JVM + library', 'javac X.java → X.class · java X', 'public static void main(String[] args)', 'Errors: compile-time · run-time · logic'],
  next: 'Module 02 fills your programs with data: variables, the eight primitive types, operators and type casting.'
};
