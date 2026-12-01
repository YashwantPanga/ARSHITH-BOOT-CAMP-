// Presentation-style diagrams for the 15 Java Programming modules, drawn by
// components/diagrams/SlideDiagram.jsx (chevrons, steps, pyramid, cycle, triad, hub, columns, stack, table).

export const JAVA_DIAGRAMS = {
  /* ------------------------------------------------------------------ 01 */
  'jv-mod-1': {
    title: 'How a Java Program Runs',
    subtitle: 'From the text you type to instructions the CPU executes.',
    slides: [
      {
        type: 'chevrons', title: 'The build-and-run pipeline', text: 'Compile once, run on any computer that has a JVM.',
        steps: [
          { title: 'Hello.java', text: 'Source code you write' },
          { title: 'javac', text: 'Checks and compiles' },
          { title: 'Hello.class', text: 'Platform-independent bytecode' },
          { title: 'JVM', text: 'Loads, verifies, interprets' },
          { title: 'JIT', text: 'Hot code → native machine code' }
        ]
      },
      {
        type: 'stack', title: 'JDK ⊃ JRE ⊃ JVM', text: 'Developers install the JDK; it contains everything below it.',
        layers: [
          { title: 'JDK', text: 'javac, java, jshell, javadoc, jar + everything in the JRE' },
          { title: 'JRE', text: 'Standard library (String, Math, ArrayList, ...) + the JVM' },
          { title: 'JVM', text: 'Class loader, bytecode verifier, interpreter, JIT, garbage collector' }
        ]
      },
      {
        type: 'columns', title: 'Three kinds of errors',
        columns: [
          { title: 'Compile-time', subtitle: 'Found by javac', items: ['Missing semicolon or brace', 'Misspelled names', 'Wrong types', 'Fix before running'] },
          { title: 'Run-time', subtitle: 'Found by the JVM', items: ['Division by zero', 'Bad array index', 'Null reference', 'Shown as exceptions'] },
          { title: 'Logic', subtitle: 'Found by testing', items: ['Wrong formula', 'Wrong condition', 'No error message', 'Compare with known answers'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 02 */
  'jv-mod-2': {
    title: 'Data Types and Expressions',
    subtitle: 'Choosing types and predicting how Java evaluates expressions.',
    slides: [
      {
        type: 'table', title: 'The primitive types you will use most',
        head: ['Type', 'Holds', 'Example', 'Watch out'],
        rows: [
          ['int', 'Whole numbers up to ±2.1 billion', 'int marks = 87;', '7 / 2 is 3, not 3.5'],
          ['long', 'Very large whole numbers', 'long views = 9_876_543_210L;', 'Needs the L suffix'],
          ['double', 'Decimals', 'double price = 499.50;', 'Not exact for money'],
          ['boolean', 'true or false', 'boolean passed = true;', 'Use == only for primitives'],
          ['char', 'One character', 'char grade = \'A\';', '\'A\' is 65 internally']
        ]
      },
      {
        type: 'chevrons', title: 'How Java evaluates total / count',
        steps: [
          { title: 'Read values', text: 'total = 245, count = 3' },
          { title: 'Check types', text: 'int and int' },
          { title: 'Apply precedence', text: '* / % before + -' },
          { title: 'Compute', text: '245 / 3 = 81 (integer)' },
          { title: 'Store', text: 'double avg = 81.0' }
        ]
      },
      {
        type: 'steps', title: 'Type conversion',
        steps: [
          { title: 'Widening is automatic', text: 'byte → short → int → long → float → double, no information lost.' },
          { title: 'Mixed expressions promote', text: '5 + 2.5 becomes 5.0 + 2.5 = 7.5.' },
          { title: 'Narrowing needs a cast', text: '(int) 9.99 gives 9: casts truncate, they do not round.' },
          { title: 'Round deliberately', text: 'Math.round(9.99) gives 10; use it when you mean rounding.' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 03 */
  'jv-mod-3': {
    title: 'Working with Text',
    subtitle: 'Strings are immutable, indexed sequences of characters.',
    slides: [
      {
        type: 'chevrons', title: 'Processing text input',
        steps: [
          { title: 'Read', text: 'Scanner.nextLine()' },
          { title: 'Clean', text: 'trim(), toLowerCase()' },
          { title: 'Split', text: 'split(" ") or split(",")' },
          { title: 'Process', text: 'indexOf, charAt, StringBuilder' },
          { title: 'Format', text: 'printf("%-10s %5.2f%n", ...)' }
        ]
      },
      {
        type: 'columns', title: 'String versus StringBuilder',
        columns: [
          { title: 'String', subtitle: 'Immutable', items: ['Methods return new Strings', 'Safe to share', 'Compare with equals()', 'Fine for a few joins'] },
          { title: 'StringBuilder', subtitle: 'Mutable', items: ['append, insert, reverse in place', 'Fast inside loops', 'Call toString() at the end', 'Not for comparisons'] }
        ]
      },
      {
        type: 'table', title: 'printf format specifiers',
        head: ['Specifier', 'Prints', 'Example output'],
        rows: [
          ['%d', 'Whole number', '42'],
          ['%.2f', 'Decimal with 2 places', '3.14'],
          ['%-10s', 'Text left-aligned in 10 spaces', 'Asha      '],
          ['%05d', 'Zero-padded number', '00042'],
          ['%,d', 'Thousands separators', '1,400,000'],
          ['%n', 'New line', '(line break)']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 04 */
  'jv-mod-4': {
    title: 'Decision Logic',
    subtitle: 'Only one path runs; order and boundaries decide which.',
    slides: [
      {
        type: 'steps', title: 'An else-if ladder for grades', text: 'Java checks from the top and stops at the first true condition.',
        steps: [
          { title: 'marks >= 90 → A+', text: 'Most specific condition first.' },
          { title: 'marks >= 75 → A', text: 'Only reached when marks < 90.' },
          { title: 'marks >= 60 → B', text: 'No lower limit needed: earlier checks were false.' },
          { title: 'marks >= 40 → C', text: 'Boundary values 40 and 39 must both be tested.' },
          { title: 'else → F', text: 'Catches everything that matched nothing.' }
        ]
      },
      {
        type: 'columns', title: 'Choosing the right construct',
        columns: [
          { title: 'if / else if', subtitle: 'Ranges and mixed conditions', items: ['marks >= 75', 'age < 12 && hasTicket', 'Order matters'] },
          { title: 'switch expression', subtitle: 'One value, exact options', items: ['case "SAT", "SUN" -> ...', 'No fall-through', 'Can return a value'] },
          { title: 'Ternary ?:', subtitle: 'Pick one of two values', items: ['n == 1 ? "item" : "items"', 'Keep it simple', 'Avoid nesting'] }
        ]
      },
      {
        type: 'triad', title: 'Testing a decision', center: 'Correct logic',
        items: [
          { title: 'Each branch', text: 'One test value inside every outcome.' },
          { title: 'Each boundary', text: 'Values on both sides: 39, 40, 41.' },
          { title: 'Invalid input', text: 'Negative, too large or empty values.' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 05 */
  'jv-mod-5': {
    title: 'Loops and Algorithm Design',
    subtitle: 'Initialize, test, update, and design before you code.',
    slides: [
      {
        type: 'cycle', title: 'How a for loop runs', center: 'for (init; test; update)',
        nodes: [{ title: 'Initialize once' }, { title: 'Test condition' }, { title: 'Run body' }, { title: 'Update variable' }]
      },
      {
        type: 'columns', title: 'Which loop?',
        columns: [
          { title: 'for', subtitle: 'Known count or range', items: ['for (int i = 0; i < n; i++)', 'Counting, tables, arrays'] },
          { title: 'while', subtitle: 'Unknown count', items: ['while (amount < target)', 'Reading until done'] },
          { title: 'do-while', subtitle: 'At least once', items: ['Menus', 'Input validation'] }
        ]
      },
      {
        type: 'chevrons', title: 'Designing an algorithm',
        steps: [
          { title: 'Understand', text: 'Solve a small case by hand' },
          { title: 'Pseudocode', text: 'Steps in plain words' },
          { title: 'Refine', text: 'Break steps down' },
          { title: 'Trace', text: 'Track variables on paper' },
          { title: 'Code & test', text: 'Edge cases: 0, 1, negatives' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 06 */
  'jv-mod-6': {
    title: 'Methods as Black Boxes',
    subtitle: 'Arguments in, a return value out, details hidden inside.',
    slides: [
      {
        type: 'chevrons', title: 'One method call',
        steps: [
          { title: 'Caller', text: 'gst(1000.0, 18)' },
          { title: 'Copy arguments', text: 'Into parameters (pass-by-value)' },
          { title: 'Run body', text: 'Local variables live here' },
          { title: 'return', text: 'Sends 180.0 back' },
          { title: 'Caller continues', text: 'Uses the result' }
        ]
      },
      {
        type: 'columns', title: 'Anatomy of a method',
        columns: [
          { title: 'Interface', subtitle: 'What callers see', items: ['Name: a verb', 'Parameter types', 'Return type', 'javadoc'] },
          { title: 'Implementation', subtitle: 'Hidden inside', items: ['Local variables', 'Loops and decisions', 'Early returns', 'Can change freely'] }
        ]
      },
      {
        type: 'table', title: 'Overloading versus overriding (preview)',
        head: ['', 'Overloading', 'Overriding (Module 09)'],
        rows: [
          ['Where', 'Same class', 'Subclass'],
          ['Parameters', 'Different', 'Identical'],
          ['Chosen', 'At compile time', 'At run time'],
          ['Example', 'max(int,int), max(double,double)', 'Savings.interest() replaces Account.interest()']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 07 */
  'jv-mod-7': {
    title: 'Arrays, Searching and Sorting',
    subtitle: 'Indexed storage and the classic algorithms built on it.',
    slides: [
      {
        type: 'steps', title: 'Binary search on a sorted array', text: 'Each step discards half of the remaining elements.',
        steps: [
          { title: 'Look at the middle', text: 'mid = low + (high - low) / 2' },
          { title: 'Found?', text: 'If a[mid] equals the target, return mid.' },
          { title: 'Go right', text: 'If a[mid] < target, set low = mid + 1.' },
          { title: 'Go left', text: 'If a[mid] > target, set high = mid - 1.' },
          { title: 'Stop', text: 'When low > high, the target is absent: return -1.' }
        ]
      },
      {
        type: 'table', title: 'Sorting algorithms compared',
        head: ['Algorithm', 'Idea', 'Time', 'Best for'],
        rows: [
          ['Selection sort', 'Pick the smallest, swap it into place', 'O(n²)', 'Learning, tiny arrays'],
          ['Bubble sort', 'Swap neighbours until sorted', 'O(n²)', 'Learning; early exit if sorted'],
          ['Insertion sort', 'Insert each item into the sorted part', 'O(n²), fast if nearly sorted', 'Small or nearly sorted data'],
          ['Arrays.sort', 'Optimized quicksort / TimSort', 'O(n log n)', 'Real programs']
        ]
      },
      {
        type: 'columns', title: 'Array interview patterns',
        columns: [
          { title: 'Two pointers', items: ['Reverse in place', 'Pair with a target sum', 'Palindromes'] },
          { title: 'Frequency array', items: ['count[ch - \'a\']++', 'Anagrams', 'Duplicates'] },
          { title: 'Prefix sums', items: ['Range sums in O(1)', 'Running totals', 'Subarray problems'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 08 */
  'jv-mod-8': {
    title: 'Classes and Objects',
    subtitle: 'One blueprint, many objects, each guarding its own state.',
    slides: [
      {
        type: 'hub', title: 'Anatomy of a class', center: 'class BankAccount',
        items: [
          { title: 'Private fields', text: 'accountNumber, holder, balance' },
          { title: 'Constructor', text: 'Validates and initializes' },
          { title: 'Behaviour methods', text: 'deposit, withdraw' },
          { title: 'Getters', text: 'getBalance, getAccountNumber' },
          { title: 'toString / equals', text: 'Readable and comparable' }
        ]
      },
      {
        type: 'chevrons', title: 'What new does',
        steps: [
          { title: 'Allocate', text: 'Memory for the fields' },
          { title: 'Defaults', text: '0, false, null' },
          { title: 'Constructor', text: 'this.field = value' },
          { title: 'Reference', text: 'Returned to the variable' }
        ]
      },
      {
        type: 'columns', title: 'static versus instance',
        columns: [
          { title: 'Instance members', subtitle: 'One copy per object', items: ['balance of each account', 'Methods that use the object’s data', 'Called on an object: acc.deposit(100)'] },
          { title: 'Static members', subtitle: 'One copy per class', items: ['Counters and constants', 'Utility methods like Math.sqrt', 'Called on the class: Ticket.getIssued()'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 09 */
  'jv-mod-9': {
    title: 'Inheritance, Polymorphism and Interfaces',
    subtitle: 'Reuse what is common; let each type supply its own behaviour.',
    slides: [
      {
        type: 'hub', title: 'An Employee hierarchy', center: 'abstract Employee',
        items: [
          { title: 'Manager', text: 'pay() = base + 20% bonus' },
          { title: 'Developer', text: 'pay() = base + overtime' },
          { title: 'Intern', text: 'pay() = fixed stipend' },
          { title: 'Shared', text: 'name, base, payslip()' }
        ]
      },
      {
        type: 'chevrons', title: 'Dynamic dispatch: e.pay()',
        steps: [
          { title: 'Variable type', text: 'Employee e decides what may be called' },
          { title: 'Object type', text: 'e refers to a Developer' },
          { title: 'Lookup', text: 'Developer overrides pay()' },
          { title: 'Run', text: 'Developer.pay() executes' }
        ]
      },
      {
        type: 'table', title: 'Abstract class versus interface',
        head: ['', 'Abstract class', 'Interface'],
        rows: [
          ['Relationship', 'is-a (shared identity)', 'can-do (capability)'],
          ['State', 'Fields and constructors', 'Only constants'],
          ['Methods', 'Abstract and concrete', 'Abstract, default and static'],
          ['How many', 'extend one', 'implement many'],
          ['Example', 'abstract class Shape', 'interface Comparable<T>']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 10 */
  'jv-mod-10': {
    title: 'Exceptions and Robust Programs',
    subtitle: 'Signal problems clearly, handle them where it makes sense, always clean up.',
    slides: [
      {
        type: 'stack', title: 'The exception hierarchy',
        layers: [
          { title: 'Throwable', text: 'The root of everything that can be thrown' },
          { title: 'Error', text: 'JVM problems such as OutOfMemoryError: do not catch' },
          { title: 'Exception (checked)', text: 'IOException, SQLException: catch or declare with throws' },
          { title: 'RuntimeException (unchecked)', text: 'NullPointer, ArithmeticException, IllegalArgument: fix the bug' }
        ]
      },
      {
        type: 'steps', title: 'What happens when an exception is thrown',
        steps: [
          { title: 'throw', text: 'The method stops at that line.' },
          { title: 'Propagate', text: 'Callers without a matching catch stop too.' },
          { title: 'catch', text: 'The first matching catch handles it; the program continues after it.' },
          { title: 'finally', text: 'Runs in every case, for cleanup.' },
          { title: 'Uncaught', text: 'The JVM prints the stack trace and the thread ends.' }
        ]
      },
      {
        type: 'triad', title: 'Building robust code', center: 'Reliable program',
        items: [
          { title: 'Validate early', text: 'Check inputs and throw IllegalArgumentException.' },
          { title: 'Close resources', text: 'try-with-resources for files and connections.' },
          { title: 'Test failures', text: 'JUnit assertThrows for every error path.' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 11 */
  'jv-mod-11': {
    title: 'The Collections Framework',
    subtitle: 'Pick the family by what you need, the class by speed and order.',
    slides: [
      {
        type: 'columns', title: 'List, Set and Map',
        columns: [
          { title: 'List', subtitle: 'Ordered, duplicates allowed', items: ['ArrayList (default)', 'LinkedList', 'get(i), add, remove'] },
          { title: 'Set', subtitle: 'Unique elements', items: ['HashSet (fast)', 'LinkedHashSet (insertion order)', 'TreeSet (sorted)'] },
          { title: 'Map', subtitle: 'Key → value', items: ['HashMap (fast)', 'LinkedHashMap (insertion order)', 'TreeMap (sorted keys)'] }
        ]
      },
      {
        type: 'chevrons', title: 'Choosing a collection',
        steps: [
          { title: 'Need lookup by key?', text: 'Yes → Map' },
          { title: 'Must be unique?', text: 'Yes → Set' },
          { title: 'Otherwise', text: 'List' },
          { title: 'Need sorted?', text: 'Tree… version' },
          { title: 'Need insertion order?', text: 'Linked… version' }
        ]
      },
      {
        type: 'table', title: 'Everyday operations and their cost',
        head: ['Operation', 'ArrayList', 'HashMap / HashSet', 'TreeMap / TreeSet'],
        rows: [
          ['Find by index or key', 'O(1) by index', 'O(1) average', 'O(log n)'],
          ['contains(value)', 'O(n)', 'O(1) average', 'O(log n)'],
          ['Add', 'O(1) at end', 'O(1) average', 'O(log n)'],
          ['Iteration order', 'Insertion', 'No guarantee', 'Sorted']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 12 */
  'jv-mod-12': {
    title: 'Lambdas and Streams',
    subtitle: 'Describe what you want; the pipeline does the looping.',
    slides: [
      {
        type: 'chevrons', title: 'A stream pipeline',
        steps: [
          { title: 'Source', text: 'orders.stream()' },
          { title: 'filter', text: 'Keep paid orders' },
          { title: 'map', text: 'Order → amount' },
          { title: 'sorted / limit', text: 'Top 3' },
          { title: 'Terminal', text: 'toList(), sum(), collect()' }
        ]
      },
      {
        type: 'table', title: 'Core functional interfaces',
        head: ['Interface', 'Takes', 'Returns', 'Lambda example'],
        rows: [
          ['Predicate<T>', 'T', 'boolean', 'm -> m >= 40'],
          ['Function<T, R>', 'T', 'R', 's -> s.length()'],
          ['Consumer<T>', 'T', 'nothing', 's -> System.out.println(s)'],
          ['Supplier<T>', 'nothing', 'T', '() -> new ArrayList<>()'],
          ['BiFunction<T, U, R>', 'T and U', 'R', '(w, h) -> w * h']
        ]
      },
      {
        type: 'columns', title: 'Collectors for summaries',
        columns: [
          { title: 'groupingBy', items: ['Map of key → group', 'With counting(), averagingDouble()', 'Like SQL GROUP BY'] },
          { title: 'partitioningBy', items: ['true / false groups', 'Passed vs failed', 'Always both keys'] },
          { title: 'joining', items: ['Strings with a separator', 'Optional prefix and suffix', '[Asha, Ravi]'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 13 */
  'jv-mod-13': {
    title: 'Recursion, Data Structures and Big-O',
    subtitle: 'Smaller copies of the same problem, and how fast solutions grow.',
    slides: [
      {
        type: 'steps', title: 'factorial(4) on the call stack',
        steps: [
          { title: 'factorial(4) = 4 × factorial(3)', text: 'Waits for the smaller call.' },
          { title: 'factorial(3) = 3 × factorial(2)', text: 'Another frame is pushed.' },
          { title: 'factorial(2) = 2 × factorial(1)', text: 'Still moving toward the base case.' },
          { title: 'factorial(1) = 1', text: 'Base case: no more calls.' },
          { title: 'Unwind: 2, 6, 24', text: 'Frames pop and finish their multiplication.' }
        ]
      },
      {
        type: 'pyramid', title: 'Growth of common complexities', text: 'Lower is faster for large n.',
        levels: [
          { title: 'O(2^n)', text: 'Naive recursive Fibonacci' },
          { title: 'O(n²)', text: 'Nested loops, bubble sort' },
          { title: 'O(n log n)', text: 'Merge sort, Arrays.sort' },
          { title: 'O(n)', text: 'Linear search, one pass' },
          { title: 'O(log n)', text: 'Binary search, balanced trees' },
          { title: 'O(1)', text: 'Array index, HashMap.get' }
        ]
      },
      {
        type: 'columns', title: 'Structures built from nodes',
        columns: [
          { title: 'Linked list', items: ['Node → next → next', 'O(1) add at head', 'O(n) search'] },
          { title: 'Stack and queue', items: ['Stack: LIFO, push/pop', 'Queue: FIFO, offer/poll', 'Use ArrayDeque'] },
          { title: 'Binary search tree', items: ['left < node < right', 'In-order = sorted', 'O(log n) when balanced'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 14 */
  'jv-mod-14': {
    title: 'Files and Data Processing',
    subtitle: 'Persist data safely and import messy real-world files robustly.',
    slides: [
      {
        type: 'chevrons', title: 'A robust CSV import',
        steps: [
          { title: 'Locate', text: 'Path.of("data", "marks.csv")' },
          { title: 'Open', text: 'try-with-resources, UTF-8' },
          { title: 'Parse', text: 'Skip header, split, trim' },
          { title: 'Validate', text: 'Report bad lines, continue' },
          { title: 'Process & write', text: 'Temp file + atomic move' }
        ]
      },
      {
        type: 'table', title: 'The Files class at a glance',
        head: ['Task', 'Method'],
        rows: [
          ['Read a small file', 'Files.readString(p) / Files.readAllLines(p)'],
          ['Read a large file line by line', 'Files.lines(p) or Files.newBufferedReader(p)'],
          ['Write or append', 'Files.writeString(p, s) / Files.write(p, lines, APPEND)'],
          ['Folders', 'Files.createDirectories, list, walk'],
          ['Copy, move, delete', 'Files.copy, Files.move, Files.deleteIfExists']
        ]
      },
      {
        type: 'columns', title: 'Choosing a storage format',
        columns: [
          { title: 'CSV', subtitle: 'Tables', items: ['Opens in spreadsheets', 'Simple to parse', 'Watch commas in text'] },
          { title: 'JSON', subtitle: 'Structured data', items: ['Nested objects', 'Jackson or Gson', 'Used by web APIs'] },
          { title: 'Database', subtitle: 'Many users, big data', items: ['JDBC + SQL', 'Transactions', 'PreparedStatement'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 15 */
  'jv-mod-15': {
    title: 'Concurrency and the Road to a Java Job',
    subtitle: 'Run work in parallel safely, then turn your skills into projects.',
    slides: [
      {
        type: 'steps', title: 'The lost update (race condition)',
        steps: [
          { title: 'Thread A reads count = 5', text: 'count++ is read, add, write.' },
          { title: 'Thread B reads count = 5', text: 'Before A has written.' },
          { title: 'Both write 6', text: 'One increment is lost.' },
          { title: 'Fix', text: 'synchronized, AtomicInteger or ConcurrentHashMap.merge make it atomic.' }
        ]
      },
      {
        type: 'hub', title: 'The concurrency toolkit', center: 'java.util.concurrent',
        items: [
          { title: 'ExecutorService', text: 'Thread pools run tasks' },
          { title: 'Callable + Future', text: 'Tasks that return results' },
          { title: 'CompletableFuture', text: 'Combine async steps' },
          { title: 'Atomic* / Concurrent*', text: 'Thread-safe data' },
          { title: 'Virtual threads', text: 'Millions of lightweight tasks' }
        ]
      },
      {
        type: 'chevrons', title: 'From learner to developer',
        steps: [
          { title: 'Core Java', text: 'This course' },
          { title: 'DSA practice', text: 'Daily problems + Big-O' },
          { title: 'Projects', text: '2–3 on GitHub with tests' },
          { title: 'SQL + JDBC + Spring Boot', text: 'Real back ends' },
          { title: 'Interviews', text: 'Explain, code, test' }
        ]
      }
    ]
  }
};
