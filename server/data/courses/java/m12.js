export default {
  n: 12,
  title: 'Lambdas, Functional Interfaces and Streams',
  description: 'Behaviour as data, lambda expression syntax, functional interfaces and the java.util.function package (Predicate, Function, Consumer, Supplier, BiFunction), method references, effectively final variables, the Streams API pipeline (source, intermediate and terminal operations), filter, map, sorted, distinct, limit, reduce, collect, grouping with Collectors, IntStream, and Optional.',
  intro: 'So far you have passed data to methods: numbers, Strings, objects. Many problems also need you to pass behaviour: “sort these products by price”, “keep only students who passed”, “run this code when the button is clicked”. Before Java 8 this required verbose anonymous classes. Lambda expressions let you write such behaviour in one short line, like s -> s.marks() >= 40.\n\nLambdas power the Streams API, which processes collections in a declarative way. Instead of writing loops that say how to do something step by step, you describe what you want: take the orders, keep the paid ones, get their amounts, add them up. The code reads like the requirement, and the library handles the looping.\n\nModern Java code, including Spring applications and Android apps, uses lambdas and streams everywhere, and interviewers routinely ask you to rewrite a loop as a stream or explain map versus flatMap. In this module you will learn the syntax, the standard functional interfaces, method references, the main stream operations, collectors for grouping and Optional for values that may be missing.',
  objectives: [
    'Write lambda expressions and explain functional interfaces.',
    'Use Predicate, Function, Consumer, Supplier and BiFunction from java.util.function.',
    'Replace simple lambdas with method references.',
    'Build stream pipelines with filter, map, sorted, distinct, limit and terminal operations.',
    'Aggregate data with reduce, count, sum, average and Collectors (toList, joining, groupingBy, counting).',
    'Use Optional to represent values that may be absent, and know when loops are clearer than streams.'
  ],
  terms: [
    ['Lambda expression', 'An anonymous function written as (parameters) -> expression or block.'],
    ['Functional interface', 'An interface with exactly one abstract method, which a lambda can implement.'],
    ['Predicate<T>', 'A function from T to boolean, used for tests and filters.'],
    ['Function<T, R>', 'A function from T to R, used for transformations.'],
    ['Consumer<T>', 'A function that takes T and returns nothing, used for actions such as printing.'],
    ['Supplier<T>', 'A function with no input that produces a T.'],
    ['Method reference', 'Shorthand such as String::length or System.out::println for a lambda that just calls a method.'],
    ['Effectively final', 'A local variable that is never reassigned, so it can be used inside a lambda.'],
    ['Stream', 'A sequence of elements processed by a pipeline of operations; it does not store data.'],
    ['Intermediate operation', 'A lazy operation such as filter or map that returns a new stream.'],
    ['Terminal operation', 'An operation such as collect, count or forEach that produces a result and ends the stream.'],
    ['Optional<T>', 'A container that may or may not hold a value, used instead of returning null.']
  ],
  diagramTitle: 'A stream pipeline',
  ascii: '  orders (List<Order>)\n      |\n      |  .stream()                      SOURCE\n      v\n  [ filter(o -> o.paid()) ]          keep paid orders        INTERMEDIATE\n      v                                                        (lazy: nothing\n  [ map(Order::amount) ]             Order -> Double            runs yet)\n      v\n  [ sorted(Comparator.reverseOrder()) ]\n      v\n  [ limit(3) ]\n      v\n  [ collect(Collectors.toList()) ]   -> [2400.0, 1999.0, 899.0]   TERMINAL\n                                                                 (triggers the work)',
  diagramExplain: 'A stream starts from a source such as a list, passes elements through intermediate operations that filter or transform them, and ends with one terminal operation that produces a result. Intermediate operations are lazy: nothing happens until the terminal operation asks for results, and elements flow through the pipeline one at a time.',
  sections: [
    {
      h: '1. From anonymous classes to lambdas',
      t: 'Suppose you want to sort names by length. You need to pass the comparison rule to the sort method. Before Java 8 you wrote an anonymous class: names.sort(new Comparator<String>() { public int compare(String a, String b) { return a.length() - b.length(); } });. Five lines of ceremony around one line of logic.\n\nA lambda expression keeps only the logic: names.sort((a, b) -> a.length() - b.length());. Read -> as “goes to”: given a and b, produce a.length() - b.length(). The parameter types are inferred from the context, so you do not write String. The compiler knows sort needs a Comparator<String>, and Comparator has one method, compare, so the lambda becomes its body.\n\nLambda syntax has a few forms. With one parameter, parentheses are optional: x -> x * 2. With no parameters, use empty parentheses: () -> System.out.println("hi"). If the body is a single expression, its value is returned automatically. For several statements use braces and an explicit return: (a, b) -> { int d = a - b; return d; }.\n\nA lambda can use local variables from the surrounding method, but only if they are effectively final, meaning they are never reassigned after initialization. This rule prevents confusing bugs, especially when lambdas run later or in another thread. Fields can be used freely.',
      code: 'import java.util.*;\n\npublic class Lambdas {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>(List.of("Kiran", "Asha", "Ravindra", "Meena"));\n        names.sort(new Comparator<String>() {                  // old style\n            public int compare(String a, String b) { return a.compareTo(b); }\n        });\n        System.out.println(names);\n        names.sort((a, b) -> a.length() - b.length());          // lambda\n        System.out.println(names);\n        Runnable hello = () -> System.out.println("Hello from a lambda");\n        hello.run();\n        int bonus = 5;                                            // effectively final\n        names.forEach(n -> System.out.println(n + " gets " + (n.length() + bonus) + " points"));\n    }\n}',
      out: '[Asha, Kiran, Meena, Ravindra]\n[Asha, Kiran, Meena, Ravindra]\nHello from a lambda\nAsha gets 9 points\nKiran gets 10 points\nMeena gets 10 points\nRavindra gets 13 points'
    },
    {
      h: '2. Functional interfaces',
      t: 'A lambda needs a target type: an interface with exactly one abstract method, called a functional interface. Comparator (compare), Runnable (run) and Comparable (compareTo) are functional interfaces you already know. You can write your own and mark it with @FunctionalInterface, which makes the compiler check that it has exactly one abstract method.\n\nThe java.util.function package provides general-purpose functional interfaces so you rarely need your own. Predicate<T> tests a value and returns boolean (test). Function<T, R> transforms a T into an R (apply). Consumer<T> does something with a value and returns nothing (accept). Supplier<T> produces a value from nothing (get). BiFunction<T, U, R> takes two inputs. UnaryOperator<T> and BinaryOperator<T> are Functions whose input and output types are the same.\n\nThese interfaces have default methods for combining behaviour. Predicates combine with and, or and negate: isAdult.and(hasId). Functions chain with andThen and compose: trim.andThen(toUpper). This lets you build complex rules from small, named, testable pieces.\n\nThere are also primitive specializations such as IntPredicate, IntFunction and ToIntFunction, which avoid boxing ints into Integers. You will see them in IntStream code. You do not need to memorize them all; your IDE suggests the right one.',
      code: 'import java.util.function.*;\n\npublic class FunctionalInterfaces {\n    @FunctionalInterface\n    interface Discount { double apply(double price); }\n\n    public static void main(String[] args) {\n        Predicate<Integer> passed = m -> m >= 40;\n        Predicate<Integer> distinction = m -> m >= 75;\n        System.out.println(passed.test(55) + " " + passed.and(distinction).test(55) + " " + passed.negate().test(30));\n        Function<String, String> clean = String::trim;\n        Function<String, Integer> cleanLength = clean.andThen(String::length);\n        System.out.println(cleanLength.apply("   Java   "));\n        Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");\n        shout.accept("lambdas are fun");\n        Supplier<Double> randomPrice = () -> 99.0;\n        BiFunction<Integer, Integer, Integer> area = (w, h) -> w * h;\n        BinaryOperator<Integer> max = (a, b) -> a > b ? a : b;\n        System.out.println(randomPrice.get() + " " + area.apply(4, 5) + " " + max.apply(8, 3));\n        Discount festive = p -> p * 0.9;\n        System.out.println(festive.apply(1000));\n    }\n}',
      out: 'true false true\n4\nLAMBDAS ARE FUN!\n99.0 20 8\n900.0'
    },
    {
      h: '3. Method references',
      t: 'Many lambdas only call an existing method: s -> s.length(), x -> System.out.println(x), s -> Integer.parseInt(s). Method references express these even more briefly, using a double colon. There are four kinds, and all are common in real code.\n\nA static method reference, Integer::parseInt, means s -> Integer.parseInt(s). A reference to an instance method of a particular object, System.out::println, means x -> System.out.println(x). A reference to an instance method of an arbitrary object of a type, String::length or String::toUpperCase, means s -> s.length(): the method is called on each element. A constructor reference, ArrayList::new or Student::new, means the arguments go to a constructor.\n\nUse a method reference when it makes the code clearer, which is most of the time when the lambda just forwards its arguments. If the lambda does any extra work, such as s -> s.length() > 3, keep the lambda.\n\nYou have already used method references with Comparator.comparing(Product::price) in Module 11. Now you know that Product::price is the same as p -> p.price().',
      code: 'import java.util.*;\nimport java.util.function.*;\n\npublic class MethodRefs {\n    record City(String name) {}\n\n    public static void main(String[] args) {\n        List<String> nums = List.of("12", "7", "30");\n        Function<String, Integer> parse = Integer::parseInt;          // static\n        int sum = 0;\n        for (String s : nums) sum += parse.apply(s);\n        System.out.println("Sum: " + sum);\n        List<String> words = List.of("java", "stream", "map");\n        words.forEach(System.out::println);                           // particular object\n        Function<String, Integer> len = String::length;               // arbitrary object\n        System.out.println(len.apply("lambda"));\n        Function<String, City> makeCity = City::new;                  // constructor\n        System.out.println(makeCity.apply("Pune"));\n        Supplier<List<String>> newList = ArrayList::new;\n        List<String> list = newList.get();\n        list.add("ok");\n        System.out.println(list);\n    }\n}',
      out: 'Sum: 49\njava\nstream\nmap\n6\nCity[name=Pune]\n[ok]'
    },
    {
      h: '4. Streams: filter, map and friends',
      t: 'A stream is a pipeline for processing a sequence of elements. You get one from a collection with list.stream(), from an array with Arrays.stream(arr), or from values with Stream.of(a, b, c). A stream does not store data and does not modify its source; it reads elements, passes them through operations and produces a result.\n\nIntermediate operations return a new stream, so they can be chained. filter(predicate) keeps elements that pass a test. map(function) transforms each element, possibly to a different type. sorted() or sorted(comparator) orders elements. distinct() removes duplicates. limit(n) keeps the first n and skip(n) drops the first n. peek(action) lets you look at elements as they pass, useful for debugging.\n\nIntermediate operations are lazy: they do nothing until a terminal operation runs. Then elements flow through the whole pipeline one at a time. That is why a pipeline with limit(3) can stop after finding three matches without processing the rest, even on a huge list.\n\nCompare the loop and stream versions in the example. Both find the names of the top three paid orders. The stream version reads like the requirement and has no temporary lists or counters, which is why many teams prefer it for this kind of data processing.',
      code: 'import java.util.*;\n\npublic class Streams {\n    record Order(String customer, double amount, boolean paid) {}\n\n    public static void main(String[] args) {\n        List<Order> orders = List.of(\n            new Order("Asha", 2400, true), new Order("Ravi", 650, false),\n            new Order("Kiran", 1999, true), new Order("Meena", 899, true),\n            new Order("Bala", 3100, false), new Order("Uma", 450, true));\n        List<String> topPaid = orders.stream()\n            .filter(Order::paid)\n            .sorted(Comparator.comparing(Order::amount).reversed())\n            .limit(3)\n            .map(Order::customer)\n            .toList();\n        System.out.println(topPaid);\n        List<Integer> squaresOfEvens = List.of(5, 2, 8, 2, 3, 8).stream()\n            .filter(n -> n % 2 == 0)\n            .distinct()\n            .map(n -> n * n)\n            .toList();\n        System.out.println(squaresOfEvens);\n        List<String> upper = List.of("java", "sql", "python").stream()\n            .map(String::toUpperCase)\n            .sorted()\n            .toList();\n        System.out.println(upper);\n    }\n}',
      out: '[Asha, Kiran, Meena]\n[4, 64]\n[JAVA, PYTHON, SQL]'
    },
    {
      h: '5. Terminal operations and reduce',
      t: 'A terminal operation ends the pipeline and produces a result. toList() (Java 16+) and collect(Collectors.toList()) gather elements into a list. count() returns how many elements there are. forEach(action) performs an action for each element. anyMatch, allMatch and noneMatch answer yes/no questions and stop as soon as the answer is known. findFirst returns the first element as an Optional. min and max take a comparator and return an Optional.\n\nreduce combines all elements into one value. reduce(0, Integer::sum) starts with 0 and adds each element; reduce(1, (a, b) -> a * b) multiplies. The first argument is the identity, the value for an empty stream. Sums are so common that numeric streams provide sum(), average(), min(), max() and summaryStatistics() directly.\n\nTo get a numeric stream from objects, use mapToInt, mapToDouble or mapToLong: orders.stream().mapToDouble(Order::amount).sum(). IntStream.range(1, 6) produces 1 to 5 and rangeClosed(1, 5) includes 5, which replaces many simple counting loops.\n\nA stream can be used only once. After a terminal operation it is consumed, and using it again throws IllegalStateException. If you need the data twice, create a new stream from the source.',
      code: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Terminal {\n    public static void main(String[] args) {\n        List<Integer> marks = List.of(72, 45, 91, 38, 66, 84);\n        System.out.println("count >= 60: " + marks.stream().filter(m -> m >= 60).count());\n        System.out.println("sum: " + marks.stream().reduce(0, Integer::sum));\n        System.out.println("max: " + marks.stream().max(Integer::compare).get());\n        System.out.println("any fail? " + marks.stream().anyMatch(m -> m < 40) + ", all pass? " + marks.stream().allMatch(m -> m >= 40));\n        IntSummaryStatistics st = marks.stream().mapToInt(Integer::intValue).summaryStatistics();\n        System.out.printf("min %d, max %d, avg %.2f%n", st.getMin(), st.getMax(), st.getAverage());\n        System.out.println("1..5 squared: " + IntStream.rangeClosed(1, 5).map(i -> i * i).boxed().toList());\n        System.out.println("factorial 10: " + LongStream.rangeClosed(1, 10).reduce(1, (a, b) -> a * b));\n        Optional<Integer> firstHigh = marks.stream().filter(m -> m > 80).findFirst();\n        System.out.println("first above 80: " + firstHigh.orElse(-1));\n    }\n}',
      out: 'count >= 60: 4\nsum: 396\nmax: 91\nany fail? true, all pass? false\nmin 38, max 91, avg 66.00\n1..5 squared: [1, 4, 9, 16, 25]\nfactorial 10: 3628800\nfirst above 80: 91'
    },
    {
      h: '6. Collectors: joining, grouping and partitioning',
      t: 'collect with a Collector turns a stream into a collection or a summary. Collectors.joining(", ") concatenates Strings with a separator, optionally with a prefix and suffix. Collectors.toSet() and toMap(keyFn, valueFn) build sets and maps. toMap needs a merge function if keys can repeat, otherwise it throws on duplicates.\n\nThe most powerful collector is groupingBy, the stream version of SQL’s GROUP BY. groupingBy(Student::branch) produces a Map<String, List<Student>>. A second collector summarizes each group: groupingBy(Student::branch, Collectors.counting()) counts per branch, and groupingBy(Student::branch, Collectors.averagingDouble(Student::cgpa)) averages. Pass TreeMap::new as a map factory to get sorted keys.\n\npartitioningBy splits elements into exactly two groups, true and false, by a predicate: passed versus failed, in stock versus out of stock. It always returns both keys, even if one group is empty.\n\nflatMap is used when each element produces several elements, for example a list of orders where each order has a list of items, and you want one stream of all items. map would give a stream of lists; flatMap flattens them into one stream.',
      code: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class Collecting {\n    record Student(String name, String branch, double cgpa) {}\n\n    public static void main(String[] args) {\n        List<Student> list = List.of(\n            new Student("Asha", "CSE", 9.1), new Student("Ravi", "ECE", 7.4),\n            new Student("Kiran", "CSE", 8.2), new Student("Meena", "MECH", 6.9),\n            new Student("Uma", "ECE", 8.8));\n        String names = list.stream().map(Student::name).collect(Collectors.joining(", ", "[", "]"));\n        System.out.println(names);\n        Map<String, Long> perBranch = list.stream()\n            .collect(Collectors.groupingBy(Student::branch, TreeMap::new, Collectors.counting()));\n        System.out.println(perBranch);\n        Map<String, Double> avg = list.stream()\n            .collect(Collectors.groupingBy(Student::branch, TreeMap::new, Collectors.averagingDouble(Student::cgpa)));\n        avg.forEach((b, a) -> System.out.printf("%s %.2f%n", b, a));\n        Map<Boolean, List<String>> eligible = list.stream()\n            .collect(Collectors.partitioningBy(s -> s.cgpa() >= 8, Collectors.mapping(Student::name, Collectors.toList())));\n        System.out.println("8+: " + eligible.get(true) + ", below: " + eligible.get(false));\n        List<List<String>> orders = List.of(List.of("pen", "ink"), List.of("book"), List.of("pen", "bag"));\n        System.out.println(orders.stream().flatMap(List::stream).distinct().sorted().toList());\n    }\n}',
      out: '[Asha, Ravi, Kiran, Meena, Uma]\n{CSE=2, ECE=2, MECH=1}\nCSE 8.65\nECE 8.10\nMECH 6.90\n8+: [Asha, Kiran, Uma], below: [Ravi, Meena]\n[bag, book, ink, pen]'
    },
    {
      h: '7. Optional: no more surprise nulls',
      t: 'Methods that search often have nothing to return: no student with that roll number, no order above that amount. Returning null forces every caller to remember a null check, and forgetting causes NullPointerException far from the cause. Optional<T> makes absence explicit in the type: a method returning Optional<Student> clearly says “there may be no student”.\n\nCreate Optionals with Optional.of(value) for a value that is definitely present, Optional.ofNullable(value) when it may be null, and Optional.empty() for none. Stream methods such as findFirst, min and max already return Optionals.\n\nUse the value safely. orElse(default) gives the value or a default. orElseGet(supplier) computes the default only when needed. orElseThrow() throws if empty, which is right when absence is a bug. ifPresent(action) runs code only when a value exists, and map transforms the value if present: findStudent(roll).map(Student::name).orElse("Unknown").\n\nAvoid calling get() without checking, which defeats the purpose, and do not use Optional for fields or method parameters; it is designed for return values. Optional is about making “maybe nothing” visible and handled.',
      code: 'import java.util.*;\n\npublic class Optionals {\n    record Student(String roll, String name, double cgpa) {}\n    static final List<Student> ALL = List.of(new Student("21CS01", "Asha", 9.1), new Student("21EC07", "Ravi", 7.4));\n\n    static Optional<Student> findByRoll(String roll) {\n        return ALL.stream().filter(s -> s.roll().equals(roll)).findFirst();\n    }\n\n    public static void main(String[] args) {\n        System.out.println(findByRoll("21CS01").map(Student::name).orElse("Unknown"));\n        System.out.println(findByRoll("99XX99").map(Student::name).orElse("Unknown"));\n        findByRoll("21EC07").ifPresent(s -> System.out.println("Found " + s.name() + " with " + s.cgpa()));\n        Optional<String> maybeEmail = Optional.ofNullable(null);\n        System.out.println(maybeEmail.isPresent() + " " + maybeEmail.orElseGet(() -> "no-email@codelekho.com"));\n        try {\n            findByRoll("00").orElseThrow(() -> new NoSuchElementException("No student 00"));\n        } catch (NoSuchElementException e) {\n            System.out.println(e.getMessage());\n        }\n    }\n}',
      out: 'Asha\nUnknown\nFound Ravi with 7.4\nfalse no-email@codelekho.com\nNo student 00'
    },
    {
      h: '8. Streams or loops? Writing good functional code',
      t: 'Streams are excellent for transforming and summarizing collections: filter, map, group, sort, count. A pipeline of four clear steps is usually easier to read than a loop with temporary lists, counters and if statements. Streams also make it simple to switch to parallel processing with parallelStream() for very large, CPU-heavy workloads, although for ordinary sizes parallel streams are often slower.\n\nLoops are still better in several situations: when you need to stop based on complex state, update several variables at once, handle checked exceptions inside the loop, or when performance in a tight loop matters. Very long stream chains with nested lambdas can be harder to debug than a simple loop. Choose whatever is clearer for the reader.\n\nKeep lambdas short and free of side effects. A lambda in filter or map should not change outside variables or collections; that makes pipelines unpredictable, especially in parallel. If a lambda grows beyond one or two lines, move the logic into a well-named method and use a method reference.\n\nFinally, format pipelines with one operation per line, as in the examples. Each line then reads like a step of the requirement, and diffs in code review show exactly what changed.',
      code: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class LoopVsStream {\n    public static void main(String[] args) {\n        List<String> words = List.of("apple", "Banana", "cherry", "date", "Elderberry", "fig");\n        List<String> loopResult = new ArrayList<>();\n        for (String w : words) {\n            if (w.length() > 4) {\n                loopResult.add(w.toLowerCase());\n            }\n        }\n        Collections.sort(loopResult);\n        List<String> streamResult = words.stream()\n            .filter(w -> w.length() > 4)\n            .map(String::toLowerCase)\n            .sorted()\n            .toList();\n        System.out.println(loopResult);\n        System.out.println(streamResult);\n        System.out.println(loopResult.equals(streamResult));\n        System.out.println(IntStream.rangeClosed(1, 20).filter(LoopVsStream::isPrime).boxed().toList());\n    }\n\n    static boolean isPrime(int n) {\n        return n > 1 && IntStream.rangeClosed(2, (int) Math.sqrt(n)).noneMatch(d -> n % d == 0);\n    }\n}',
      out: '[apple, banana, cherry, elderberry]\n[apple, banana, cherry, elderberry]\ntrue\n[2, 3, 5, 7, 11, 13, 17, 19]'
    }
  ],
  lab: {
    title: 'Hands-on Lab 12: sales analytics with streams',
    steps: [
      ['Create a record Sale(String region, String product, int qty, double price) and a list of at least 8 sales.', 'record Sale(String region, String product, int qty, double price) {\n    double total() { return qty * price; }\n}', 'Adding total() to the record keeps the calculation in one place.'],
      ['Compute total revenue with mapToDouble and sum.', 'double revenue = sales.stream().mapToDouble(Sale::total).sum();\nSystem.out.printf("Revenue: %.2f%n", revenue);', 'mapToDouble gives a DoubleStream with sum, average and max.'],
      ['Find revenue per region, sorted by region.', 'Map<String, Double> byRegion = sales.stream()\n    .collect(Collectors.groupingBy(Sale::region, TreeMap::new,\n             Collectors.summingDouble(Sale::total)));', 'groupingBy with summingDouble is the stream version of SQL GROUP BY with SUM.'],
      ['Find the best-selling product by quantity.', 'String best = sales.stream()\n    .collect(Collectors.groupingBy(Sale::product, Collectors.summingInt(Sale::qty)))\n    .entrySet().stream()\n    .max(Map.Entry.comparingByValue())\n    .map(Map.Entry::getKey)\n    .orElse("none");', 'Group first, then stream the map’s entries to find the maximum.'],
      ['List the products sold in the North region, without duplicates and alphabetically.', 'List<String> north = sales.stream()\n    .filter(s -> s.region().equals("North"))\n    .map(Sale::product)\n    .distinct()\n    .sorted()\n    .toList();', 'Write the same with a loop afterwards and compare which one you find clearer.']
    ]
  },
  examples: [
    {
      title: 'Word frequency in one pipeline',
      code: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class WordCount {\n    public static void main(String[] args) {\n        String text = "the quick brown fox jumps over the lazy dog the fox";\n        Map<String, Long> freq = Arrays.stream(text.split(" "))\n            .collect(Collectors.groupingBy(w -> w, TreeMap::new, Collectors.counting()));\n        System.out.println(freq);\n        List<String> top2 = freq.entrySet().stream()\n            .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))\n            .limit(2)\n            .map(e -> e.getKey() + "=" + e.getValue())\n            .toList();\n        System.out.println(top2);\n    }\n}',
      out: '{brown=1, dog=1, fox=2, jumps=1, lazy=1, over=1, quick=1, the=3}\n[the=3, fox=2]',
      explanation: 'groupingBy with counting builds the frequency map in one step. Streaming the entries, sorting by count (descending, then by word) and limiting to 2 gives the top words. This replaces about 20 lines of loop code.'
    },
    {
      title: 'Composing predicates for a filter screen',
      code: 'import java.util.*;\nimport java.util.function.Predicate;\n\npublic class Filters {\n    record Phone(String brand, int price, double rating, boolean fiveG) {}\n\n    public static void main(String[] args) {\n        List<Phone> phones = List.of(\n            new Phone("A", 14999, 4.2, true), new Phone("B", 9999, 4.0, false),\n            new Phone("C", 18999, 4.5, true), new Phone("D", 12999, 4.4, true));\n        Predicate<Phone> under16k = p -> p.price() <= 16000;\n        Predicate<Phone> goodRating = p -> p.rating() >= 4.3;\n        Predicate<Phone> has5G = Phone::fiveG;\n        Predicate<Phone> chosen = under16k.and(has5G).and(goodRating);\n        phones.stream().filter(chosen).forEach(p -> System.out.println(p.brand() + " Rs " + p.price()));\n        System.out.println(phones.stream().filter(under16k.negate()).map(Phone::brand).toList());\n    }\n}',
      out: 'D Rs 12999\n[C]',
      explanation: 'Each filter in a shopping app is a small named Predicate. and, or and negate combine them, so the user’s selections can be assembled at run time without writing a new if statement for every combination.'
    }
  ],
  best: [
    'Keep lambdas short; move longer logic into named methods and use method references.',
    'Write one stream operation per line for readability.',
    'Avoid side effects inside filter and map; use collect to build results.',
    'Return Optional from search methods instead of null; never call get() unchecked.',
    'Use mapToInt/mapToDouble for numeric sums and averages.',
    'Choose a loop when it is clearer, for example with complex state or checked exceptions.'
  ],
  mistakes: [
    'Reusing a stream after a terminal operation (IllegalStateException).',
    'Forgetting the terminal operation, so the pipeline never runs.',
    'Modifying a captured local variable inside a lambda (not effectively final).',
    'Using toMap with duplicate keys and no merge function.',
    'Calling Optional.get() without checking isPresent().',
    'Using parallelStream() everywhere, expecting it to be faster.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. From a list of integers, print the sum of the squares of the odd numbers using streams.\n2. Given a list of names, print them in upper case, sorted by length then alphabetically, joined by " | ".\n3. Count employees per department and find the department with the highest average salary.\n4. From a list of sentences, produce a sorted list of distinct words using flatMap.\n5. Write a method that returns Optional<Product> for the cheapest product in a category.\n6. Rewrite three loops from earlier modules as streams and decide which version is clearer.'
  },
  mini: {
    title: 'Mini project: e-commerce order analytics',
    objective: 'Answer business questions about orders with streams and collectors.',
    requirements: [
      'Records Order(id, customer, city, List<Item> items, boolean delivered) and Item(name, qty, price).',
      'Report revenue per city, top 3 customers by spend, and the most popular item (using flatMap).',
      'List undelivered orders older than a given id using filter and sorted.',
      'All lookups that may find nothing must return Optional.'
    ],
    deliverable: 'OrderAnalytics.java with sample data and a printed report.'
  },
  takeaways: [
    'Lambdas pass behaviour as values; they implement functional interfaces.',
    'Predicate, Function, Consumer, Supplier and BiFunction cover most needs.',
    'Method references (Type::method) shorten lambdas that just call a method.',
    'Streams: source → lazy intermediate operations → one terminal operation.',
    'Collectors group and summarize; Optional makes missing values explicit.'
  ],
  quickRef: [
    'x -> x * 2 · (a, b) -> a + b · () -> 42 · s -> { ...; return v; }',
    'Predicate.test · Function.apply · Consumer.accept · Supplier.get',
    'list.stream().filter(...).map(...).sorted(...).limit(n).toList()',
    'mapToInt(...).sum() · count() · anyMatch · reduce(0, Integer::sum)',
    'Collectors.joining · groupingBy(f, counting()) · partitioningBy · Optional.orElse'
  ],
  refs: [
    ['Lambda expressions (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/javaOO/lambdaexpressions.html'],
    ['Lambda expressions (dev.java)', 'https://dev.java/learn/lambdas/'],
    ['The Stream API (dev.java)', 'https://dev.java/learn/api/streams/'],
    ['java.util.stream.Collectors API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html'],
    ['java.util.Optional API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html']
  ],
  quiz: [
    ['What is a functional interface?', ['An interface with no methods', 'An interface with exactly one abstract method', 'Any interface in java.util', 'A class with static methods'], 1, 'A lambda can implement an interface with a single abstract method.'],
    ['Which functional interface returns a boolean?', ['Function', 'Consumer', 'Predicate', 'Supplier'], 2, 'Predicate<T>.test returns boolean.'],
    ['What does .map(String::length) do in a stream of Strings?', ['Filters short strings', 'Turns each String into its length', 'Sorts by length', 'Counts the strings'], 1, 'map transforms each element; String::length means s -> s.length().'],
    ['When do intermediate operations like filter actually run?', ['Immediately', 'When a terminal operation is called', 'Never', 'At compile time'], 1, 'Streams are lazy; the terminal operation triggers processing.'],
    ['What does Optional.empty().orElse("none") return?', ['null', '"none"', 'An exception', 'An empty String'], 1, 'orElse provides the default when no value is present.']
  ],

  skills: ['Write lambda expressions', 'Use functional interfaces', 'Build stream pipelines', 'Group data with Collectors', 'Use Optional'],
  prereq: ['Module 11: collections and Comparators', 'Module 09: interfaces'],
  analogy: 'A stream pipeline is like a water purifier with several stages: water (data) flows in, a sediment filter removes dirt (filter), a carbon stage changes taste (map), and the tap at the end (terminal operation) gives you the glass. Nothing flows until you open the tap, which is exactly why streams are lazy.',
  why: 'Modern Java codebases use lambdas and streams in almost every class, especially for data processing and in frameworks like Spring. Interviewers ask you to convert loops to streams, explain lazy evaluation, use groupingBy and avoid null with Optional.',
  workflow: {
    title: 'Writing a stream pipeline',
    nodes: [
      ['source', 'Source', 'Where the data comes from', 'List, array or range', 'Stream', 'list.stream(), Arrays.stream(arr) or IntStream.range(a, b).'],
      ['filter', 'Filter', 'Keep what matters', 'All elements', 'Relevant elements', 'Use filter with a Predicate, ideally a named one.'],
      ['transform', 'Transform', 'Change shape', 'Elements', 'Values you need', 'map, mapToInt or flatMap converts objects into the values you will use.'],
      ['order', 'Order and trim', 'sorted, distinct, limit', 'Values', 'Ordered subset', 'Sort with a Comparator, remove duplicates, keep the first n.'],
      ['finish', 'Terminal', 'Produce the result', 'Pipeline', 'List, number, map or Optional', 'toList, sum, count, collect(groupingBy(...)) or findFirst.'],
      ['check', 'Check', 'Compare with a loop', 'Result', 'Verified answer', 'For important logic, compare once with a simple loop or a hand calculation.']
    ],
    explanation: 'Start from a source, filter, transform, order and trim, then finish with one terminal operation. Read the pipeline aloud: it should sound like the requirement.'
  },
  caseStudy: {
    title: 'A 200-line report in 20 lines',
    problem: 'A training institute’s monthly report (enrolments per course, revenue per city, top performers) lived in a 200-line method full of nested loops and temporary maps that nobody dared to change.',
    data: 'Lists of enrolment records with course, city, fee and score.',
    steps: ['The team modelled each row as a record.', 'Each report section became one stream pipeline with groupingBy or sorted/limit.', 'They wrote tests comparing old and new outputs on last year’s data.', 'The old method was deleted after the outputs matched exactly.'],
    result: 'The report shrank to about 20 readable lines, and adding a new section took minutes instead of a day.',
    limitations: 'For huge data sets, such reports usually move to SQL or a data platform; streams fit in-memory data.'
  },
  exercises: [
    { title: 'Count with a stream', objective: 'Use filter and count.', problem: 'What does List.of(3, 8, 12, 5, 20, 7).stream().filter(n -> n > 6).count() return?', answer: 4, verify: 'import java.util.*; public class Main { public static void main(String[] a) { System.out.println(List.of(3, 8, 12, 5, 20, 7).stream().filter(n -> n > 6).count()); } }', hints: ['Which numbers are greater than 6?'], solution: ['8, 12, 20 and 7 → 4 numbers.'], explanation: 'count is a terminal operation returning a long.' },
    { title: 'map and reduce', objective: 'Combine transformations.', problem: 'What is List.of(1, 2, 3, 4).stream().map(x -> x * x).reduce(0, Integer::sum)?', answer: 30, verify: 'import java.util.*; public class Main { public static void main(String[] a) { System.out.println(List.of(1, 2, 3, 4).stream().map(x -> x * x).reduce(0, Integer::sum)); } }', hints: ['Square each number, then add.'], solution: ['1 + 4 + 9 + 16 = 30.'], explanation: 'reduce starts from the identity 0 and adds each squared value.' },
    { title: 'Pipeline output', type: 'Short answer', objective: 'Read a pipeline.', problem: 'What does System.out.println(Stream.of("kiwi", "apple", "fig", "banana").filter(s -> s.length() > 3).map(String::toUpperCase).sorted().toList()); print?', accept: ['[APPLE, BANANA, KIWI]'], verify: 'import java.util.stream.*; public class Main { public static void main(String[] a) { System.out.println(Stream.of("kiwi", "apple", "fig", "banana").filter(s -> s.length() > 3).map(String::toUpperCase).sorted().toList()); } }', hints: ['fig is removed.', 'Then upper case and sort.'], solution: ['kiwi, apple, banana remain → KIWI, APPLE, BANANA → sorted.'], explanation: 'Each step works on the output of the previous one.' },
    { title: 'Which interface?', objective: 'Match lambdas to interfaces.', problem: 'Which functional interface fits the lambda () -> new ArrayList<String>()?', options: ['Predicate<List<String>>', 'Supplier<List<String>>', 'Consumer<List<String>>', 'Function<String, List<String>>'], answer: 1, hints: ['No input, one output.'], solution: ['A Supplier takes nothing and returns a value.'], explanation: 'ArrayList::new is the method-reference form.' },
    { title: 'Effectively final', objective: 'Understand capture rules.', problem: 'int count = 0; list.forEach(x -> count++); Why does this not compile?', options: ['forEach does not accept lambdas', 'count is modified inside the lambda, so it is not effectively final', 'count must be a long', 'Lambdas cannot use int'], answer: 1, hints: ['What rule applies to local variables used in lambdas?'], solution: ['Local variables captured by lambdas must not be reassigned.'], explanation: 'Use list.size() or a stream count() instead.' }
  ],
  checks: [
    ['What is the method-reference form of s -> s.toUpperCase()?', ['String::toUpperCase()', 'String::toUpperCase', 's::toUpperCase', 'toUpperCase::String'], 1, 'Type::method calls the method on each element.'],
    ['Which collector gives a Map<Boolean, List<T>>?', ['groupingBy', 'partitioningBy', 'joining', 'toSet'], 1, 'partitioningBy splits by a predicate into true and false groups.'],
    ['What happens if you call a terminal operation twice on the same stream?', ['It works', 'IllegalStateException: stream has already been operated upon or closed', 'It returns empty results', 'Compile error'], 1, 'Streams are single-use; create a new one from the source.']
  ],
  cheat: ['x -> expr · (a, b) -> { return v; } · Type::method', 'Predicate · Function · Consumer · Supplier · BiFunction', 'stream → filter/map/sorted/distinct/limit → toList/count/sum/collect', 'groupingBy · partitioningBy · joining · Optional.orElse'],
  next: 'Module 13 explores recursion and builds data structures by hand: linked lists, stacks, queues and binary search trees, with Big-O analysis.'
};
