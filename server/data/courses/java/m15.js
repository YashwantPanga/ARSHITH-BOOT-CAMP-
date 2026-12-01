export default {
  n: 15,
  title: 'Threads, Concurrency and Job-Ready Java',
  description: 'Why concurrency matters, creating threads with Runnable and lambdas, join and sleep, race conditions and synchronized, atomic variables and concurrent collections, ExecutorService, Callable and Future, CompletableFuture, deadlocks and safe design, virtual threads, then packages, JAR files, Maven, JDBC and Spring Boot in brief, and a roadmap for Java interviews and projects.',
  intro: 'Modern computers have many CPU cores, and modern applications do many things at once. A web server handles thousands of users simultaneously. A food-delivery app downloads the menu while you scroll, tracks your rider and plays a notification sound. A data job processes a million records faster when the work is split across eight cores. Doing several things at the same time is called concurrency, and in Java it starts with threads.\n\nConcurrency is powerful but has its own class of bugs. When two threads change the same data at the same moment, results can be silently wrong, and the bug may appear only once in a thousand runs. In this module you will see these race conditions with your own eyes, then fix them with synchronization, atomic variables, concurrent collections and, most importantly, the high-level executor framework that professionals use.\n\nThe second half of the module prepares you for real projects and jobs: organizing code in packages, building JAR files, managing dependencies with Maven, connecting to databases with JDBC, an overview of Spring Boot, and a practical roadmap for Java interviews. By the end you will have the full picture of how the Java you learned fits into professional software development.',
  objectives: [
    'Explain processes, threads and concurrency, and create threads with Runnable and lambdas.',
    'Coordinate threads with start, join and sleep, and recognize race conditions.',
    'Protect shared data with synchronized, atomic variables and concurrent collections.',
    'Run tasks with ExecutorService, Callable, Future and CompletableFuture.',
    'Avoid deadlocks and design thread-safe code; know what virtual threads are.',
    'Organize projects with packages, JARs and Maven, and plan the path to a Java developer job.'
  ],
  terms: [
    ['Process', 'A running program with its own memory, such as the JVM running your application.'],
    ['Thread', 'An independent path of execution inside a process; threads share the process’s memory.'],
    ['Concurrency', 'Several tasks making progress during overlapping time periods.'],
    ['Parallelism', 'Several tasks literally running at the same instant on different CPU cores.'],
    ['Race condition', 'A bug where the result depends on the unpredictable timing of threads accessing shared data.'],
    ['synchronized', 'A keyword that lets only one thread at a time run a block or method locked on an object.'],
    ['Atomic variable', 'A variable such as AtomicInteger whose updates are indivisible and thread-safe.'],
    ['ExecutorService', 'A managed pool of threads that runs submitted tasks.'],
    ['Future', 'A handle to the result of a task that may still be running.'],
    ['Deadlock', 'A situation where threads wait for each other’s locks forever.'],
    ['Virtual thread', 'A lightweight thread (Java 21+) managed by the JVM, allowing millions of concurrent tasks.'],
    ['Maven', 'A build tool that compiles, tests and packages Java projects and downloads dependencies.']
  ],
  diagramTitle: 'Why shared data needs protection',
  ascii: '  count = 5                     Thread A              Thread B\n                                read count (5)\n                                                      read count (5)\n                                add 1 -> 6\n                                                      add 1 -> 6\n                                write 6\n                                                      write 6\n  count = 6   <- one increment was LOST (should be 7)\n\n  With synchronized / AtomicInteger:\n  Thread A: [read 5, add, write 6]   then   Thread B: [read 6, add, write 7]\n  count = 7   <- each update is indivisible\n\n  ExecutorService pool (4 threads)  <-- tasks: [t1][t2][t3][t4][t5][t6] ...',
  diagramExplain: 'count++ is really three steps: read, add, write. If two threads interleave those steps, one update overwrites the other. Locks and atomic classes make the three steps indivisible. In real applications, a thread pool runs many small tasks on a few reusable threads.',
  sections: [
    {
      h: '1. Threads: doing several things at once',
      t: 'Every Java program starts with one thread, the main thread, which runs main. You can start more. A thread needs a task, which is any Runnable, an interface with one method, run(). Because Runnable is a functional interface, a lambda is enough: Thread t = new Thread(() -> System.out.println("working")); t.start();.\n\nCall start(), not run(). start() creates a new thread that runs the task concurrently, while the main thread continues immediately. Calling run() directly just executes the code in the current thread like a normal method call, with no concurrency at all, a classic interview trick question.\n\nOnce started, threads run independently, and the operating system decides when each one gets CPU time. The order of their output is therefore unpredictable and may change from run to run. If the main thread needs the results of other threads, it calls join(), which waits until that thread finishes. Thread.sleep(ms) pauses the current thread, which is useful for demonstrations and simple polling, and throws the checked InterruptedException.\n\nIn the example, three threads each compute part of a sum. Their output lines may appear in any order, so the example prints only the combined result after join(), which is always the same.',
      code: 'public class Threads {\n    public static void main(String[] args) throws InterruptedException {\n        long[] partial = new long[3];\n        Thread[] workers = new Thread[3];\n        for (int t = 0; t < 3; t++) {\n            final int id = t;\n            workers[t] = new Thread(() -> {\n                long sum = 0;\n                for (int i = id * 1_000_000 + 1; i <= (id + 1) * 1_000_000; i++) sum += i;\n                partial[id] = sum;                 // each thread writes its own slot\n            });\n            workers[t].start();\n        }\n        for (Thread w : workers) w.join();         // wait for all three\n        long total = partial[0] + partial[1] + partial[2];\n        System.out.println("Sum of 1..3,000,000 = " + total);\n        System.out.println("Formula check: " + (total == 3_000_000L * 3_000_001L / 2));\n    }\n}',
      out: 'Sum of 1..3,000,000 = 4500001500000\nFormula check: true'
    },
    {
      h: '2. Race conditions and synchronized',
      t: 'Threads share the objects of the program. That is what makes them useful, and also what makes them dangerous. Consider two threads each doing count++ 100,000 times on the same field. You would expect 200,000. In practice the result is often less, and different on each run. count++ is not a single step: it reads the value, adds one and writes it back, and two threads can interleave those steps so that one update is lost.\n\nThis is a race condition. Its outcome depends on timing, so it may pass every test on your laptop and fail on a busy server. The fix is to make the update atomic: only one thread may perform it at a time. The synchronized keyword does this. A synchronized method or block acquires a lock on an object; other threads that want the same lock must wait until it is released.\n\nSynchronize every access to shared mutable data, both reads and writes, using the same lock. Keep synchronized sections short, because while one thread holds the lock, others wait. Synchronization also guarantees visibility: changes made inside a synchronized block are seen by the next thread that acquires the same lock.\n\nThe safest shared data is no shared mutable data at all. Immutable objects (final fields, records, Strings) can be shared freely between threads, and giving each thread its own data, as the previous example did with one array slot per thread, avoids races entirely.',
      code: 'public class RaceCondition {\n    static int unsafeCount = 0;\n    static int safeCount = 0;\n    static synchronized void safeIncrement() { safeCount++; }\n\n    public static void main(String[] args) throws InterruptedException {\n        Runnable task = () -> {\n            for (int i = 0; i < 100_000; i++) {\n                unsafeCount++;          // race condition\n                safeIncrement();        // one thread at a time\n            }\n        };\n        Thread a = new Thread(task), b = new Thread(task);\n        a.start(); b.start();\n        a.join(); b.join();\n        System.out.println("safe count:   " + safeCount);\n        System.out.println("unsafe count is 200000? " + (unsafeCount == 200_000) + " (often false, varies per run)");\n    }\n}'
    },
    {
      h: '3. Atomic variables and concurrent collections',
      t: 'For simple counters and flags, the java.util.concurrent.atomic package offers lock-free classes: AtomicInteger, AtomicLong and AtomicBoolean. counter.incrementAndGet() and counter.addAndGet(5) perform the read-modify-write as one indivisible operation using special CPU instructions, which is usually faster than synchronized. LongAdder is even faster for counters updated by many threads.\n\nOrdinary collections like ArrayList and HashMap are not thread-safe. If several threads add to the same ArrayList, elements can be lost or the list can be corrupted, sometimes with strange exceptions. The java.util.concurrent package provides safe alternatives designed for heavy concurrent use.\n\nConcurrentHashMap is the standard thread-safe map; its merge and compute methods update a key atomically, which makes counting words from many threads safe. CopyOnWriteArrayList suits lists that are read very often and changed rarely, such as a list of event listeners. BlockingQueue implementations such as LinkedBlockingQueue let producer threads put tasks in and consumer threads take them out, waiting automatically when the queue is empty or full.\n\nThe example counts with an AtomicInteger and a ConcurrentHashMap from four threads at once. Because every update is atomic, the results are always correct.',
      code: 'import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class Atomics {\n    public static void main(String[] args) throws InterruptedException {\n        AtomicInteger hits = new AtomicInteger();\n        Map<String, Integer> perPage = new ConcurrentHashMap<>();\n        String[] pages = {"home", "courses", "home", "pricing", "home", "courses"};\n        List<Thread> threads = new ArrayList<>();\n        for (int t = 0; t < 4; t++) {\n            Thread th = new Thread(() -> {\n                for (int i = 0; i < 10_000; i++) {\n                    hits.incrementAndGet();\n                    perPage.merge(pages[i % pages.length], 1, Integer::sum);   // atomic per key\n                }\n            });\n            threads.add(th);\n            th.start();\n        }\n        for (Thread th : threads) th.join();\n        System.out.println("total hits: " + hits.get());\n        System.out.println(new TreeMap<>(perPage));\n    }\n}',
      out: 'total hits: 40000\n{courses=13332, home=20000, pricing=6668}'
    },
    {
      h: '4. ExecutorService, Callable and Future',
      t: 'Creating a new Thread for every task does not scale: threads are expensive to create, and a server that started one per request would collapse under load. Professional code uses thread pools through the ExecutorService interface. Executors.newFixedThreadPool(4) creates a pool of four reusable threads; you submit tasks, and the pool runs them as threads become free.\n\nA Runnable returns nothing. When a task should produce a result, use Callable<T>, whose call() method returns a value and may throw exceptions. Submitting a Callable returns a Future<T>, a handle to the result that will exist later. future.get() waits for the task to finish and returns the result, or rethrows the task’s exception wrapped in ExecutionException.\n\ninvokeAll submits a whole list of Callables and returns a list of Futures in the same order, which makes parallel processing of independent work items easy: check prices on several websites, resize many images, process files in a folder.\n\nAlways shut the pool down when you are finished, with shutdown() followed by awaitTermination, or use try-with-resources, since ExecutorService is AutoCloseable from Java 19. A pool that is never shut down keeps its threads alive and can stop your program from exiting.',
      code: 'import java.util.*;\nimport java.util.concurrent.*;\n\npublic class Executors1 {\n    static boolean isPrime(int n) {\n        if (n < 2) return false;\n        for (int d = 2; (long) d * d <= n; d++) if (n % d == 0) return false;\n        return true;\n    }\n\n    public static void main(String[] args) throws Exception {\n        ExecutorService pool = Executors.newFixedThreadPool(4);\n        List<Callable<Integer>> tasks = new ArrayList<>();\n        for (int block = 0; block < 4; block++) {\n            final int start = block * 250_000 + 1, end = (block + 1) * 250_000;\n            tasks.add(() -> {\n                int count = 0;\n                for (int n = start; n <= end; n++) if (isPrime(n)) count++;\n                return count;\n            });\n        }\n        int total = 0;\n        List<Future<Integer>> results = pool.invokeAll(tasks);\n        for (int i = 0; i < results.size(); i++) {\n            int c = results.get(i).get();\n            System.out.println("block " + (i + 1) + ": " + c + " primes");\n            total += c;\n        }\n        pool.shutdown();\n        pool.awaitTermination(10, TimeUnit.SECONDS);\n        System.out.println("Primes up to 1,000,000: " + total);\n    }\n}',
      out: 'block 1: 22044 primes\nblock 2: 19494 primes\nblock 3: 18700 primes\nblock 4: 18260 primes\nPrimes up to 1,000,000: 78498'
    },
    {
      h: '5. CompletableFuture: composing asynchronous work',
      t: 'Future.get() blocks: the calling thread waits doing nothing. Modern applications often need to start several slow operations, such as calls to other services or database queries, combine their results and continue, without blocking threads unnecessarily. CompletableFuture supports this style.\n\nCompletableFuture.supplyAsync(() -> fetchPrice()) starts a task asynchronously and returns immediately. thenApply transforms the result when it arrives, thenAccept consumes it, thenCombine merges two independent results, and allOf waits for many. exceptionally provides a fallback value if a step fails. join() finally waits for and returns the result, like get() but without checked exceptions.\n\nThis lets you describe a workflow such as: fetch the product and its reviews in parallel, combine them into a page, and use cached data if the review service fails. Each step runs when its inputs are ready.\n\nThe example fetches a price and a discount in parallel (simulated with short sleeps), combines them and handles a failing service with a fallback. Because the final result depends only on the data, not on timing, the output is always the same.',
      code: 'import java.util.concurrent.*;\n\npublic class Async {\n    static void pause(int ms) {\n        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }\n    }\n\n    public static void main(String[] args) {\n        CompletableFuture<Double> price = CompletableFuture.supplyAsync(() -> { pause(200); return 1999.0; });\n        CompletableFuture<Double> discount = CompletableFuture.supplyAsync(() -> { pause(150); return 0.15; });\n        CompletableFuture<String> offer = price\n            .thenCombine(discount, (p, d) -> p * (1 - d))\n            .thenApply(finalPrice -> String.format("Offer price: Rs %.2f", finalPrice));\n        System.out.println(offer.join());\n        CompletableFuture<Integer> stock = CompletableFuture\n            .supplyAsync(() -> { if (true) throw new IllegalStateException("inventory service down"); return 5; })\n            .exceptionally(ex -> { System.out.println("Fallback because: " + ex.getCause().getMessage()); return 0; });\n        System.out.println("Stock shown: " + stock.join());\n    }\n}',
      out: 'Offer price: Rs 1699.15\nFallback because: inventory service down\nStock shown: 0'
    },
    {
      h: '6. Deadlocks, safe design and virtual threads',
      t: 'A deadlock happens when two threads each hold a lock the other needs: thread 1 locks account A and waits for account B, while thread 2 locks B and waits for A. Neither can continue, and the program hangs forever without any error message. The standard prevention is to always acquire multiple locks in the same global order, for example by account number, so circular waiting is impossible.\n\nThread-safe design follows a few rules. Prefer immutable objects and confine mutable data to one thread. Use high-level tools (executors, concurrent collections, atomics, CompletableFuture) rather than raw threads and wait/notify. Keep locked sections short and never call unknown code while holding a lock. Document which classes are thread-safe.\n\nTesting concurrent code is hard because bugs depend on timing. Run tests many times, use stress tests with many threads, and rely on well-tested library classes instead of clever hand-made synchronization. Tools such as thread dumps (jstack) show where threads are stuck when a program hangs.\n\nJava 21 introduced virtual threads, lightweight threads managed by the JVM rather than the operating system. You can create millions of them, one per task, with Executors.newVirtualThreadPerTaskExecutor(). They make the simple “one thread per request” style scale to huge numbers of concurrent requests that spend most of their time waiting on I/O, and frameworks such as Spring Boot can use them with a single setting.',
      code: 'import java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class VirtualThreads {\n    public static void main(String[] args) throws Exception {\n        AtomicInteger done = new AtomicInteger();\n        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 0; i < 10_000; i++) {\n                exec.submit(() -> {\n                    Thread.sleep(50);          // simulated I/O wait\n                    done.incrementAndGet();\n                    return null;\n                });\n            }\n        }                                       // close() waits for all tasks\n        System.out.println("Completed tasks: " + done.get());\n        Object lockA = new Object(), lockB = new Object();\n        Runnable safe = () -> {\n            synchronized (lockA) {              // every thread locks A before B: no deadlock\n                synchronized (lockB) { done.incrementAndGet(); }\n            }\n        };\n        Thread t1 = new Thread(safe), t2 = new Thread(safe);\n        t1.start(); t2.start(); t1.join(); t2.join();\n        System.out.println("After ordered locking: " + done.get());\n    }\n}',
      out: 'Completed tasks: 10000\nAfter ordered locking: 10002'
    },
    {
      h: '7. Packages, JARs, Maven and the Java ecosystem',
      t: 'Real projects contain hundreds of classes, organized into packages, which are namespaces that also map to folders. A file starting with package com.codelekho.billing; lives in the folder com/codelekho/billing. Package names use reversed domain names to stay globally unique. Classes in other packages are used with import statements, and the default (package-private) access you met in Module 08 means “visible within the same package”.\n\nCompiled classes and resources are distributed as a JAR (Java ARchive), a zip file with a manifest. A JAR whose manifest names the main class runs with java -jar app.jar on any machine with a JVM. Libraries are also JARs, and a typical application uses dozens of them: JSON parsing, logging, database drivers, testing.\n\nMaven (and its alternative, Gradle) manages all of this. A pom.xml file declares the project, its Java version and its dependencies by coordinates such as org.junit.jupiter:junit-jupiter:5.10.2. Maven downloads them from Maven Central, compiles your code, runs your tests and builds the JAR with commands like mvn test and mvn package. The standard layout puts code in src/main/java and tests in src/test/java, which every Java developer recognizes.\n\nTwo technologies come next in most Java careers. JDBC connects Java to databases such as MySQL and PostgreSQL: open a Connection, run a PreparedStatement with parameters (never string concatenation, which allows SQL injection) and read a ResultSet. Spring Boot is the most popular framework for building web applications and REST APIs in Java; it builds on everything in this course: classes, interfaces, annotations, collections, exceptions and lambdas.',
      code: '<!-- pom.xml (the essential parts) -->\n<project>\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>com.codelekho</groupId>\n  <artifactId>billing</artifactId>\n  <version>1.0.0</version>\n  <properties>\n    <maven.compiler.release>21</maven.compiler.release>\n  </properties>\n  <dependencies>\n    <dependency>\n      <groupId>org.junit.jupiter</groupId>\n      <artifactId>junit-jupiter</artifactId>\n      <version>5.10.2</version>\n      <scope>test</scope>\n    </dependency>\n  </dependencies>\n</project>\n\n<!-- commands -->\n$ mvn test       # compile and run all tests\n$ mvn package    # build target/billing-1.0.0.jar',
      lang: 'text'
    },
    {
      h: '8. From learner to Java developer',
      t: 'You now know core Java: syntax, control flow, methods, arrays, OOP, exceptions, collections, generics, lambdas, streams, recursion, data structures, files and concurrency. That is exactly what campus placements and entry-level interviews test. The next step is to turn knowledge into evidence: projects, practice and clear explanations.\n\nBuild two or three complete projects and put them on GitHub with clean code, a README, screenshots and tests. Good choices are a console banking or library system (OOP, collections, file storage), a REST API with Spring Boot and a database (CRUD for students, products or tasks), and a data-processing tool (CSV import, streams, reports). One deep, well-tested project impresses more than ten half-finished ones.\n\nPractice data structures and algorithms regularly: arrays, strings, hashing, two pointers, recursion, linked lists, stacks, queues, trees, sorting and searching. Solve problems by first explaining the brute force, then optimizing, then stating time and space complexity, exactly as in Modules 05, 07 and 13. Rehearse core Java theory questions: JDK vs JRE vs JVM, OOP pillars, overloading vs overriding, abstract class vs interface, String immutability, equals and hashCode, checked vs unchecked exceptions, ArrayList vs LinkedList, HashMap internals and thread safety.\n\nFinally, keep learning in public: read other people’s code on GitHub, contribute small fixes, write short posts about what you build, and take mock interviews. Consistency matters more than intensity. An hour a day for three months of focused practice is enough to be ready for most entry-level Java roles.',
      table: [
        ['Area', 'What to show', 'Where you learned it'],
        ['Core Java', 'Clean classes, methods and exceptions', 'Modules 01–10'],
        ['Collections and streams', 'Right data structure, readable pipelines', 'Modules 11–12'],
        ['DSA', 'Arrays, strings, recursion, trees, Big-O', 'Modules 05, 07, 13'],
        ['Files and data', 'CSV import, reports, robust I/O', 'Module 14'],
        ['Concurrency', 'Executors, thread safety', 'Module 15'],
        ['Next steps', 'JDBC, Spring Boot, Git, SQL, REST', 'Projects and the CodeLekho SQL course']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 15: a parallel file processor',
    steps: [
      ['Create 8 CSV files of random sales data in a temporary folder.', 'Path dir = Files.createTempDirectory("sales");\nRandom rnd = new Random(7);\nfor (int f = 1; f <= 8; f++) {\n    List<String> rows = new ArrayList<>();\n    for (int r = 0; r < 50_000; r++) rows.add("item" + rnd.nextInt(100) + "," + (rnd.nextInt(900) + 100));\n    Files.write(dir.resolve("sales" + f + ".csv"), rows);\n}', 'A fixed seed makes the data identical on every run, so sequential and parallel totals can be compared.'],
      ['Write a Callable that totals one file.', 'Callable<Long> totalOf(Path file) {\n    return () -> {\n        long sum = 0;\n        for (String line : Files.readAllLines(file)) sum += Long.parseLong(line.split(",")[1]);\n        return sum;\n    };\n}', 'A Callable may throw IOException; Future.get wraps it in ExecutionException.'],
      ['Process the files sequentially and time it.', 'long t0 = System.nanoTime();\nlong seq = 0;\nfor (Path f : files) seq += totalOf(f).call();\nlong seqMs = (System.nanoTime() - t0) / 1_000_000;', 'This gives the baseline time and the correct total.'],
      ['Process them with a fixed pool of 4 threads and compare.', 'try (ExecutorService pool = Executors.newFixedThreadPool(4)) {\n    List<Callable<Long>> jobs = files.stream().map(this::totalOf).toList();\n    long par = 0;\n    for (Future<Long> fu : pool.invokeAll(jobs)) par += fu.get();\n    System.out.println(par == seq ? "Totals match" : "MISMATCH");\n}', 'The totals must match exactly. On a multi-core machine the parallel version is usually faster.'],
      ['Package the program as a runnable JAR.', '$ javac -d out FileProcessor.java\n$ jar --create --file processor.jar --main-class FileProcessor -C out .\n$ java -jar processor.jar', 'This is the same JAR mechanism that Maven automates with mvn package.']
    ]
  },
  examples: [
    {
      title: 'Producer and consumer with a BlockingQueue',
      code: 'import java.util.concurrent.*;\n\npublic class ProducerConsumer {\n    public static void main(String[] args) throws InterruptedException {\n        BlockingQueue<Integer> orders = new LinkedBlockingQueue<>(5);\n        final int POISON = -1;\n        Thread kitchen = new Thread(() -> {\n            int cooked = 0, value = 0;\n            try {\n                while (true) {\n                    int order = orders.take();          // waits when empty\n                    if (order == POISON) break;\n                    cooked++;\n                    value += order;\n                }\n            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }\n            System.out.println("Kitchen cooked " + cooked + " orders worth Rs " + value);\n        });\n        kitchen.start();\n        for (int i = 1; i <= 20; i++) orders.put(i * 10);   // waits when full\n        orders.put(POISON);\n        kitchen.join();\n    }\n}',
      out: 'Kitchen cooked 20 orders worth Rs 2100',
      explanation: 'The main thread produces orders and the kitchen thread consumes them. put blocks when the queue holds 5 orders, take blocks when it is empty, so the threads coordinate without any manual locking. A special “poison” value tells the consumer to stop.'
    },
    {
      title: 'Thread-safe bank transfers with ordered locks',
      code: 'import java.util.concurrent.*;\n\npublic class Transfers {\n    static class Account {\n        final int id; private long balance;\n        Account(int id, long balance) { this.id = id; this.balance = balance; }\n        synchronized long balance() { return balance; }\n    }\n\n    static void transfer(Account from, Account to, long amount) {\n        Account first = from.id < to.id ? from : to;     // global lock order prevents deadlock\n        Account second = first == from ? to : from;\n        synchronized (first) {\n            synchronized (second) {\n                if (from.balance >= amount) { from.balance -= amount; to.balance += amount; }\n            }\n        }\n    }\n\n    public static void main(String[] args) throws Exception {\n        Account a = new Account(1, 10_000), b = new Account(2, 10_000);\n        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {\n            for (int i = 0; i < 1000; i++) {\n                pool.submit(() -> transfer(a, b, 7));\n                pool.submit(() -> transfer(b, a, 5));\n            }\n        }\n        System.out.println("A " + a.balance() + ", B " + b.balance() + ", total " + (a.balance() + b.balance()));\n    }\n}',
      out: 'A 8000, B 12000, total 20000',
      explanation: 'Thousands of transfers run concurrently in both directions. Locking both accounts in a fixed order (by id) makes every transfer atomic and makes deadlock impossible. The total money is always 20,000, proving no update was lost.'
    }
  ],
  best: [
    'Use ExecutorService (or virtual-thread executors) instead of creating raw threads per task.',
    'Prefer immutable objects and thread confinement over shared mutable state.',
    'Protect every access to shared mutable data with the same lock, an atomic class or a concurrent collection.',
    'Acquire multiple locks in a fixed global order; keep locked sections short.',
    'Always shut down executors (try-with-resources from Java 19).',
    'Organize code in packages, build with Maven or Gradle, and keep tests in src/test/java.'
  ],
  mistakes: [
    'Calling run() instead of start() and wondering why nothing runs in parallel.',
    'Updating shared counters or collections from several threads without synchronization.',
    'Forgetting join() and reading results before threads finish.',
    'Locking in different orders in different methods, causing deadlocks.',
    'Never shutting down a thread pool, so the program does not exit.',
    'Building SQL queries by concatenating user input instead of using PreparedStatement.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Start three threads that each print their name five times; observe the interleaving.\n2. Show a race condition on a shared counter, then fix it three ways: synchronized, AtomicInteger, LongAdder.\n3. Use an ExecutorService to compute the factorials of 15 numbers in parallel with Callables.\n4. Fetch three simulated services with CompletableFuture and combine their results with a fallback.\n5. Write a deadlock on purpose with two locks, then fix it with lock ordering.\n6. Convert one of your earlier projects into a Maven project with JUnit tests and a runnable JAR.'
  },
  mini: {
    title: 'Mini project: multi-threaded download simulator',
    objective: 'Simulate downloading many files with a thread pool and live progress.',
    requirements: [
      'Each “download” is a Callable that sleeps in steps and reports progress to a ConcurrentHashMap.',
      'A fixed pool of 4 threads downloads 12 files; a scheduled task prints overall progress every half second.',
      'Failures (random but seeded) are retried once; final results come from Futures.',
      'Package as a Maven project with tests for the progress calculation.'
    ],
    deliverable: 'A GitHub repository with the Maven project, README, sample output and tests.'
  },
  takeaways: [
    'Threads run tasks concurrently and share memory; start() runs, join() waits.',
    'Unsynchronized shared updates cause race conditions; use synchronized, atomics or concurrent collections.',
    'ExecutorService, Callable, Future and CompletableFuture are the professional tools.',
    'Avoid deadlocks with consistent lock order; virtual threads make massive concurrency simple.',
    'Packages, JARs and Maven organize real projects; projects plus DSA practice lead to jobs.'
  ],
  quickRef: [
    'new Thread(() -> work()).start(); t.join();',
    'synchronized void inc() { count++; } · AtomicInteger.incrementAndGet()',
    'ExecutorService pool = Executors.newFixedThreadPool(4); pool.submit(task); future.get();',
    'CompletableFuture.supplyAsync(...).thenApply(...).exceptionally(...).join()',
    'mvn test · mvn package · java -jar app.jar'
  ],
  refs: [
    ['Concurrency (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/essential/concurrency/index.html'],
    ['java.util.concurrent package', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html'],
    ['Virtual threads (JEP 444)', 'https://openjdk.org/jeps/444'],
    ['Maven in 5 minutes', 'https://maven.apache.org/guides/getting-started/maven-in-five-minutes.html'],
    ['Spring Boot getting started', 'https://spring.io/guides/gs/spring-boot']
  ],
  quiz: [
    ['What is the difference between start() and run() on a Thread?', ['None', 'start() runs the task in a new thread; run() runs it in the current thread', 'run() is faster', 'start() runs twice'], 1, 'Only start() creates concurrency.'],
    ['Why can count++ give wrong results with two threads?', ['++ is slow', 'It is read, add and write, which threads can interleave', 'int is too small', 'Threads cannot use static fields'], 1, 'Interleaved updates are lost: a race condition.'],
    ['Which class gives thread-safe counters without locks?', ['Integer', 'AtomicInteger', 'ArrayList', 'StringBuilder'], 1, 'AtomicInteger performs indivisible updates.'],
    ['What does Future.get() do?', ['Cancels the task', 'Waits for the task and returns its result', 'Starts the task', 'Returns null immediately'], 1, 'get blocks until the result is ready.'],
    ['How do you prevent deadlocks when locking two accounts?', ['Use more threads', 'Always lock them in the same global order', 'Use sleep', 'Avoid synchronized entirely'], 1, 'A consistent lock order makes circular waiting impossible.']
  ],

  skills: ['Create and coordinate threads', 'Fix race conditions', 'Use executors and futures', 'Write thread-safe code', 'Build with Maven and plan a Java career'],
  prereq: ['Module 12: lambdas', 'Module 10: exceptions', 'Module 11: collections'],
  analogy: 'A restaurant kitchen is a thread pool: a few cooks (threads) handle many orders (tasks) from a ticket rail (queue). If two cooks write on the same order slip at once, the order gets garbled (race condition), so only one cook holds the slip at a time (lock). If cook 1 holds the only knife and waits for the pan while cook 2 holds the pan and waits for the knife, dinner never comes out (deadlock).',
  why: 'Every server-side Java application is concurrent, and Spring Boot, Kafka, Android and big-data tools all rely on threads and executors. Thread safety, synchronized vs atomic, executors and deadlocks are standard interview questions, and Maven and project structure are expected from day one on the job.',
  workflow: {
    title: 'Running work concurrently, safely',
    nodes: [
      ['split', 'Split the work', 'Independent tasks', 'Big job', 'Tasks', 'Divide the job into tasks that do not depend on each other: one file, one block of numbers, one request.'],
      ['shared', 'Find shared state', 'What do tasks share?', 'Tasks', 'Shared data list', 'Prefer no sharing; otherwise list every shared variable and collection.'],
      ['protect', 'Protect it', 'Locks, atomics, concurrent collections', 'Shared data', 'Thread-safe data', 'Use AtomicInteger, ConcurrentHashMap or synchronized with one consistent lock.'],
      ['run', 'Run with a pool', 'ExecutorService', 'Tasks', 'Futures', 'Submit tasks to a pool (or virtual threads) instead of creating raw threads.'],
      ['combine', 'Combine results', 'Futures or CompletableFuture', 'Futures', 'Final result', 'Collect results with get/join and handle failures with exceptionally or try-catch.'],
      ['verify', 'Verify', 'Compare and stress test', 'Result', 'Confidence', 'Compare with a sequential version and run many times with many threads.']
    ],
    explanation: 'Split work into independent tasks, minimize and protect shared state, run tasks in a pool, combine results safely and verify against a sequential run. This keeps concurrent code both fast and correct.'
  },
  caseStudy: {
    title: 'Overbooked seats on a ticketing site',
    problem: 'During a popular concert sale, a ticketing site sold the same seat to two different people.',
    data: 'Booking code checked “is the seat free?” and then marked it booked, as two separate steps, from many request threads.',
    steps: ['Two requests checked the same seat at the same moment and both saw it free.', 'Both then booked it: a classic check-then-act race condition.', 'The team made check-and-book a single atomic operation (ConcurrentHashMap.putIfAbsent, and a unique constraint in the database).', 'They load-tested with thousands of simultaneous bookings for the same seat.'],
    result: 'Exactly one booking succeeded per seat; the others received “seat just taken”.',
    limitations: 'Real systems need the database to enforce uniqueness too, because several servers run at once.'
  },
  exercises: [
    { title: 'start or run?', objective: 'Know thread basics.', problem: 'Which call actually runs a Thread’s task concurrently in a new thread?', options: ['t.run()', 't.start()', 't.join()', 't.sleep()'], answer: 1, hints: ['One of them is just a normal method call.'], solution: ['start() asks the JVM to create a new thread that calls run().'], explanation: 'Calling run() directly executes the code in the current thread.' },
    { title: 'Atomic total', objective: 'Reason about thread-safe counters.', problem: '4 threads each call counter.incrementAndGet() 2,500 times on one AtomicInteger starting at 0. What is the final value?', answer: 10000, verify: 'import java.util.concurrent.atomic.AtomicInteger; public class Main { public static void main(String[] a) throws Exception { AtomicInteger c = new AtomicInteger(); Thread[] t = new Thread[4]; for (int i = 0; i < 4; i++) { t[i] = new Thread(() -> { for (int k = 0; k < 2500; k++) c.incrementAndGet(); }); t[i].start(); } for (Thread x : t) x.join(); System.out.println(c.get()); } }', hints: ['Atomic increments are never lost.'], solution: ['4 × 2,500 = 10,000.'], explanation: 'With a plain int and ++, the result could be smaller.' },
    { title: 'Future result', type: 'Short answer', objective: 'Use Callable and Future.', problem: 'ExecutorService ex = Executors.newSingleThreadExecutor(); Future<Integer> f = ex.submit(() -> 6 * 7); What does System.out.println(f.get()); print?', accept: ['42'], verify: 'import java.util.concurrent.*; public class Main { public static void main(String[] a) throws Exception { ExecutorService ex = Executors.newSingleThreadExecutor(); Future<Integer> f = ex.submit(() -> 6 * 7); System.out.println(f.get()); ex.shutdown(); } }', hints: ['get waits for the Callable’s return value.'], solution: ['The task returns 42.'], explanation: 'Remember to shut the executor down afterwards.' },
    { title: 'Deadlock cause', objective: 'Recognize deadlocks.', problem: 'Thread 1 locks A then B; thread 2 locks B then A. What can happen?', options: ['Nothing unusual', 'A deadlock where each waits for the other forever', 'A compile error', 'Data is lost'], answer: 1, hints: ['Each thread may hold one lock and want the other.'], solution: ['If both take their first lock, both wait forever.'], explanation: 'Use one global order (always A before B).' },
    { title: 'Maven command', type: 'Short answer', objective: 'Know build tools.', problem: 'Which Maven command (two words, starting with mvn) compiles the code, runs the tests and builds the JAR file?', accept: ['mvn package', 'mvn install'], hints: ['It packages the project.'], solution: ['mvn package builds target/<name>.jar after running tests.'], explanation: 'mvn install also copies the JAR into your local repository.' }
  ],
  checks: [
    ['Which collection is designed for safe concurrent access as a map?', ['HashMap', 'TreeMap', 'ConcurrentHashMap', 'LinkedHashMap'], 2, 'ConcurrentHashMap allows safe concurrent reads and updates.'],
    ['What does join() do?', ['Starts a thread', 'Waits for a thread to finish', 'Merges two threads', 'Stops a thread'], 1, 'The calling thread blocks until the other thread ends.'],
    ['What is the main benefit of virtual threads?', ['They run faster on one core', 'Millions of lightweight threads for tasks that mostly wait on I/O', 'They remove the need for synchronization', 'They replace the JVM'], 1, 'They make thread-per-task designs scale.']
  ],
  cheat: ['start() · join() · sleep()', 'synchronized · AtomicInteger · ConcurrentHashMap', 'ExecutorService · Callable · Future · CompletableFuture', 'lock order · virtual threads · packages · JAR · Maven'],
  next: 'Course complete: build your capstone project, take the proctored final assessment, and earn your CodeLekho Java Programming certificate.'
};
