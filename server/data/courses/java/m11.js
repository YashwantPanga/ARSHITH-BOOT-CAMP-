export default {
  n: 11,
  title: 'Collections, Generics and Records',
  description: 'Why arrays are not enough, ArrayList and its methods, wrapper classes and autoboxing, the List interface and LinkedList, iterating and removing safely, HashSet, LinkedHashSet and TreeSet, HashMap, LinkedHashMap and TreeMap, generics and type safety, writing generic classes and methods, records, and sorting with Comparable and Comparator.',
  intro: 'Arrays have a fixed size, and real data rarely does. A shopping cart grows and shrinks, a chat receives new messages every second, and a class gains and loses students. You could copy arrays into bigger ones by hand, but Java already provides a complete, well-tested toolkit for this: the Collections Framework, in the java.util package.\n\nThe framework offers three main families. Lists keep elements in order and allow duplicates, like a playlist. Sets keep unique elements, like the set of registered email addresses. Maps store key-value pairs, like a phone book that maps names to numbers. Each family has several implementations with different performance characteristics, and choosing well is a mark of an experienced developer.\n\nCollections work with generics, the angle-bracket syntax List<String>, which tells the compiler what type of elements a collection holds so it can catch mistakes early. You will also meet records, a compact way to write data classes, and Comparators for sorting objects in any order. After this module you will rarely use raw arrays for business data again.',
  objectives: [
    'Use ArrayList to store, add, get, set, remove and search elements, with wrapper classes and autoboxing.',
    'Program to interfaces (List, Set, Map) and choose between ArrayList, LinkedList, HashSet, TreeSet, HashMap and TreeMap.',
    'Iterate collections with for-each and Iterator, and remove elements safely.',
    'Count, group and look up data with maps.',
    'Explain generics, write a generic class and a generic method.',
    'Model data with records and sort objects with Comparable and Comparator.'
  ],
  terms: [
    ['Collection', 'An object that groups multiple elements, such as a List or Set.'],
    ['ArrayList', 'A resizable array implementation of List: fast access by index.'],
    ['LinkedList', 'A doubly linked implementation of List and Deque: fast insertion and removal at the ends.'],
    ['Set', 'A collection with no duplicate elements.'],
    ['Map', 'A collection of key-value pairs where each key appears at most once.'],
    ['Generics', 'Type parameters such as List<String> that make collections type-safe without casts.'],
    ['Wrapper class', 'An object version of a primitive: Integer for int, Double for double, and so on.'],
    ['Autoboxing', 'Automatic conversion between a primitive and its wrapper, such as int to Integer.'],
    ['Iterator', 'An object that walks through a collection and can remove the current element safely.'],
    ['Hashing', 'Turning a key into a number (hashCode) to find its bucket quickly in HashMap and HashSet.'],
    ['Record', 'A concise immutable data class (Java 16+) that generates constructor, accessors, equals, hashCode and toString.'],
    ['Comparator', 'An object that defines an ordering between two objects, used for sorting.']
  ],
  diagramTitle: 'The Collections Framework at a glance',
  ascii: '                      Collection<E>                     Map<K,V>\n                /           |          \\                    /     |      \\\n           List<E>       Set<E>      Queue<E>        HashMap LinkedHashMap TreeMap\n          /      \\       /   |   \\       |           (fast)  (insertion   (sorted\n   ArrayList LinkedList HashSet |  TreeSet ArrayDeque           order)      keys)\n   (index)   (ends)    (fast)   |  (sorted)\n                          LinkedHashSet\n                          (insertion order)\n\n   List  = ordered, duplicates allowed     [Asha, Ravi, Asha]\n   Set   = unique elements                 {Asha, Ravi}\n   Map   = key -> value                    {Asha=82, Ravi=91}',
  diagramExplain: 'Interfaces (List, Set, Queue, Map) describe what a collection does; classes such as ArrayList and HashMap are implementations with different speed and ordering. Declare variables with the interface type and pick the implementation that matches your needs.',
  sections: [
    {
      h: '1. ArrayList: a resizable array',
      t: 'ArrayList is the most used collection in Java. It works like an array that grows automatically: create it empty, add as many elements as you like, and it handles the resizing. Create one with List<String> names = new ArrayList<>();. The <String> says it holds Strings, and the empty diamond <> lets Java infer the type on the right side.\n\nThe core methods are easy to remember. add(x) appends to the end and add(i, x) inserts at a position. get(i) reads and set(i, x) replaces the element at index i. remove(i) removes by index and remove(x) removes the first matching object. size() returns the number of elements (not length), contains(x) and indexOf(x) search, isEmpty() checks for no elements, and clear() empties the list.\n\nCollections hold objects, not primitives. To store numbers, use the wrapper classes: List<Integer>, List<Double>, List<Character>. Java converts between int and Integer automatically, called autoboxing and unboxing, so list.add(5) and int x = list.get(0) just work. Be careful with remove on a List<Integer>: list.remove(1) removes the element at index 1, while list.remove(Integer.valueOf(1)) removes the value 1.\n\nArrayList gives very fast access by index, because it really is an array inside. Adding at the end is fast too. Inserting or removing near the front is slower, because all later elements must shift. Lists print nicely with println, unlike arrays.',
      code: 'import java.util.ArrayList;\nimport java.util.List;\n\npublic class Lists {\n    public static void main(String[] args) {\n        List<String> cart = new ArrayList<>();\n        cart.add("Notebook");\n        cart.add("Pen");\n        cart.add("Bag");\n        cart.add(1, "Pencil");               // insert at index 1\n        System.out.println(cart + " size " + cart.size());\n        cart.set(2, "Gel pen");\n        cart.remove("Bag");\n        System.out.println(cart.get(0) + " | " + cart.contains("Pencil") + " | " + cart.indexOf("Gel pen"));\n        System.out.println(cart);\n        List<Integer> marks = new ArrayList<>(List.of(72, 1, 88, 1));\n        marks.remove(1);                         // removes index 1\n        marks.remove(Integer.valueOf(1));        // removes the value 1\n        int first = marks.get(0);                // unboxing\n        System.out.println(marks + " first " + first);\n    }\n}',
      out: '[Notebook, Pencil, Pen, Bag] size 4\nNotebook | true | 2\n[Notebook, Pencil, Gel pen]\n[72, 88] first 72'
    },
    {
      h: '2. Iterating and removing safely',
      t: 'The simplest way to visit every element is the for-each loop: for (String item : cart). Use an indexed loop with get(i) when you need positions. Since Java 8 there is also list.forEach(item -> ...), which you will understand fully in Module 12.\n\nRemoving elements while looping needs care. If you remove from a list inside a for-each loop, Java throws ConcurrentModificationException, because the loop’s hidden iterator notices the list changed under it. An indexed loop that removes elements will silently skip the element after each removed one, because everything shifts left.\n\nThere are three safe ways. Use an explicit Iterator and its remove() method: Iterator<String> it = list.iterator(); while (it.hasNext()) { if (...) it.remove(); }. Loop backwards by index, so shifting does not affect the elements you have not visited yet. Or, simplest of all, use removeIf with a condition: list.removeIf(m -> m < 40);.\n\nThe example demonstrates the problem and the three solutions on a list of marks, removing failing scores.',
      code: 'import java.util.*;\n\npublic class SafeRemove {\n    public static void main(String[] args) {\n        List<Integer> marks = new ArrayList<>(List.of(35, 72, 28, 90, 39, 64));\n        try {\n            for (int m : marks) if (m < 40) marks.remove(Integer.valueOf(m));\n        } catch (ConcurrentModificationException e) {\n            System.out.println("for-each removal fails: ConcurrentModificationException");\n        }\n        List<Integer> a = new ArrayList<>(List.of(35, 72, 28, 90, 39, 64));\n        Iterator<Integer> it = a.iterator();\n        while (it.hasNext()) if (it.next() < 40) it.remove();\n        System.out.println("Iterator:  " + a);\n        List<Integer> b = new ArrayList<>(List.of(35, 72, 28, 90, 39, 64));\n        for (int i = b.size() - 1; i >= 0; i--) if (b.get(i) < 40) b.remove(i);\n        System.out.println("Backwards: " + b);\n        List<Integer> c = new ArrayList<>(List.of(35, 72, 28, 90, 39, 64));\n        c.removeIf(m -> m < 40);\n        System.out.println("removeIf:  " + c);\n    }\n}',
      out: 'for-each removal fails: ConcurrentModificationException\nIterator:  [72, 90, 64]\nBackwards: [72, 90, 64]\nremoveIf:  [72, 90, 64]'
    },
    {
      h: '3. List, LinkedList and programming to interfaces',
      t: 'List is an interface; ArrayList and LinkedList are two implementations. Declare variables with the interface type, List<String> names = new ArrayList<>();, and use the class name only after new. Then the rest of your code depends only on what a list can do, and you can switch implementations by changing one word. Method parameters and return types should also use interfaces: static double average(List<Integer> marks).\n\nLinkedList stores elements as a chain of nodes, each pointing to the next and previous node. Adding or removing at the beginning or end is very fast, because no elements shift. But reaching the element at index 500 requires walking through 500 nodes, so get(i) is slow. You will build a linked list yourself in Module 13.\n\nIn practice ArrayList is the right choice almost always, even when you add to the middle occasionally, because modern CPUs love contiguous memory. Choose LinkedList, or better ArrayDeque, when you need a queue or stack with lots of additions and removals at the ends. ArrayDeque supports addFirst, addLast, pollFirst, pollLast, push and pop.\n\nList.of(a, b, c) creates a small immutable list, handy for constants and test data. Trying to add to it throws UnsupportedOperationException. Wrap it in new ArrayList<>(List.of(...)) when you need a modifiable copy.',
      table: [
        ['Operation', 'ArrayList', 'LinkedList', 'ArrayDeque'],
        ['get(i) by index', 'Very fast', 'Slow (walks nodes)', 'Not supported'],
        ['Add / remove at the end', 'Fast', 'Fast', 'Fast'],
        ['Add / remove at the front', 'Slow (shifts)', 'Fast', 'Fast'],
        ['Memory per element', 'Low', 'Higher (node links)', 'Low'],
        ['Typical use', 'Most lists', 'Rarely needed today', 'Queues and stacks']
      ]
    },
    {
      h: '4. Sets: unique elements',
      t: 'A Set holds each element at most once. Adding a duplicate does nothing, and add returns false to tell you. Sets answer “have I seen this before?” very quickly, which makes them ideal for removing duplicates, tracking visited items and checking membership, such as registered emails or used coupon codes.\n\nHashSet is the fastest general-purpose set. It uses each element’s hashCode to find its place, so contains, add and remove take about the same time whether the set has ten elements or ten million. It does not keep any particular order. LinkedHashSet is almost as fast and remembers insertion order. TreeSet keeps elements sorted and supports range queries such as first(), last(), headSet and tailSet, at the cost of being somewhat slower.\n\nFor your own classes in a HashSet, equals and hashCode must be overridden consistently (Module 08); otherwise two equal objects will be treated as different. Records (section 7) do this automatically. For a TreeSet, elements must be Comparable or you must supply a Comparator.\n\nSets support set algebra through bulk methods: addAll is union, retainAll is intersection and removeAll is difference. For example, the students who registered for both Java and Python are javaStudents.retainAll(pythonStudents) on a copy of the first set.',
      code: 'import java.util.*;\n\npublic class Sets {\n    public static void main(String[] args) {\n        List<String> emails = List.of("a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com");\n        Set<String> unique = new LinkedHashSet<>(emails);     // keeps first-seen order\n        System.out.println(unique + " (" + emails.size() + " -> " + unique.size() + ")");\n        Set<String> used = new HashSet<>();\n        System.out.println(used.add("SAVE10") + " " + used.add("SAVE10"));\n        Set<Integer> sorted = new TreeSet<>(List.of(42, 7, 19, 88, 7, 3));\n        System.out.println(sorted);\n        TreeSet<Integer> t = (TreeSet<Integer>) sorted;\n        System.out.println("first " + t.first() + ", last " + t.last() + ", below 20 " + t.headSet(20));\n        Set<String> java = new TreeSet<>(List.of("Asha", "Ravi", "Kiran"));\n        Set<String> python = new TreeSet<>(List.of("Ravi", "Meena", "Kiran"));\n        Set<String> both = new TreeSet<>(java);\n        both.retainAll(python);\n        Set<String> all = new TreeSet<>(java);\n        all.addAll(python);\n        System.out.println("both " + both + ", all " + all);\n    }\n}',
      out: '[a@x.com, b@x.com, c@x.com] (5 -> 3)\ntrue false\n[3, 7, 19, 42, 88]\nfirst 3, last 88, below 20 [3, 7, 19]\nboth [Kiran, Ravi], all [Asha, Kiran, Meena, Ravi]'
    },
    {
      h: '5. Maps: key-value lookup',
      t: 'A Map stores pairs: each unique key maps to one value. Think of a phone book (name → number), a dictionary (word → meaning), or a cart (product → quantity). put(key, value) adds or replaces, get(key) returns the value or null if the key is absent, containsKey checks for a key, remove deletes a pair, and size counts pairs.\n\nHashMap is the fast, everyday choice and does not guarantee any order. LinkedHashMap keeps insertion order, which is useful for predictable output. TreeMap keeps keys sorted. To loop over a map, iterate over map.entrySet(), where each Map.Entry has getKey() and getValue(), or over keySet() and values() separately.\n\nThe most common map task is counting. getOrDefault(key, 0) returns 0 for missing keys, so counts.put(word, counts.getOrDefault(word, 0) + 1) counts occurrences. Even shorter is counts.merge(word, 1, Integer::sum). For grouping, computeIfAbsent(key, k -> new ArrayList<>()).add(value) creates the list the first time a key appears.\n\nMaps turn slow nested-loop searches into instant lookups. Finding whether any two numbers in a list sum to a target takes n² comparisons with loops, but only one pass with a map of values you have already seen. This “two-sum” trick is one of the most famous interview problems.',
      code: 'import java.util.*;\n\npublic class Maps {\n    public static void main(String[] args) {\n        Map<String, Integer> stock = new HashMap<>();\n        stock.put("pen", 120);\n        stock.put("notebook", 45);\n        stock.put("pen", 100);                       // replaces\n        System.out.println(stock.get("pen") + " " + stock.get("bag") + " " + stock.containsKey("notebook"));\n        String text = "to be or not to be that is the question";\n        Map<String, Integer> counts = new TreeMap<>();\n        for (String w : text.split(" ")) counts.merge(w, 1, Integer::sum);\n        System.out.println(counts);\n        Map<Character, List<String>> byLetter = new TreeMap<>();\n        for (String name : List.of("Asha", "Ravi", "Anil", "Kiran", "Rekha")) {\n            byLetter.computeIfAbsent(name.charAt(0), k -> new ArrayList<>()).add(name);\n        }\n        for (Map.Entry<Character, List<String>> e : byLetter.entrySet()) {\n            System.out.println(e.getKey() + " -> " + e.getValue());\n        }\n        int[] nums = {2, 7, 11, 15};\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int need = 9 - nums[i];\n            if (seen.containsKey(need)) System.out.println("Pair at " + seen.get(need) + " and " + i);\n            seen.put(nums[i], i);\n        }\n    }\n}',
      out: '100 null true\n{be=2, is=1, not=1, or=1, question=1, that=1, the=1, to=2}\nA -> [Asha, Anil]\nK -> [Kiran]\nR -> [Ravi, Rekha]\nPair at 0 and 1'
    },
    {
      h: '6. Generics: type-safe code',
      t: 'Before generics (Java 5), collections stored plain Objects. You could put a String and an Integer into the same list, and every get needed a cast: String s = (String) list.get(0);. A wrong cast compiled fine and failed at run time with ClassCastException. Generics fix this by letting you say what a collection holds, List<String>, so the compiler rejects wrong additions and no casts are needed.\n\nYou can write your own generic classes. class Box<T> { private T value; ... } declares a type parameter T, a placeholder that is filled in when the class is used: Box<String>, Box<Integer>. Inside the class, T is used like any type. Common type parameter names are T (type), E (element), K and V (key and value) and R (result).\n\nMethods can be generic too: static <T> T firstOrDefault(List<T> list, T fallback). The <T> before the return type declares the method’s own type parameter. Bounded type parameters restrict what T can be: <T extends Comparable<T>> means T must be comparable, so the method can call compareTo, for example to find a maximum of any comparable type.\n\nGenerics only work with object types, which is why you write List<Integer> rather than List<int>. They are checked at compile time and erased at run time (type erasure), so you cannot write new T() or check instanceof List<String>. These limits rarely matter in everyday code.',
      code: 'import java.util.*;\n\nclass Pair<A, B> {\n    private final A first;\n    private final B second;\n    Pair(A first, B second) { this.first = first; this.second = second; }\n    A getFirst() { return first; }\n    B getSecond() { return second; }\n    @Override public String toString() { return "(" + first + ", " + second + ")"; }\n}\n\npublic class Generics {\n    static <T extends Comparable<T>> T maxOf(List<T> items) {\n        T best = items.get(0);\n        for (T x : items) if (x.compareTo(best) > 0) best = x;\n        return best;\n    }\n\n    static <T> T firstOrDefault(List<T> list, T fallback) {\n        return list.isEmpty() ? fallback : list.get(0);\n    }\n\n    public static void main(String[] args) {\n        Pair<String, Integer> p = new Pair<>("Asha", 82);\n        System.out.println(p + " -> " + p.getFirst().toUpperCase() + " " + (p.getSecond() + 5));\n        System.out.println(maxOf(List.of(4, 19, 7)) + " " + maxOf(List.of("pear", "apple", "mango")));\n        System.out.println(firstOrDefault(new ArrayList<String>(), "none"));\n        List<String> names = new ArrayList<>();\n        names.add("Ravi");\n        // names.add(42);   // compile error: int cannot be converted to String\n        String n = names.get(0);   // no cast needed\n        System.out.println(n);\n    }\n}',
      out: '(Asha, 82) -> ASHA 87\n19 pear\nnone\nRavi'
    },
    {
      h: '7. Records: concise data classes',
      t: 'Many classes exist only to carry data: a student’s name and marks, a product’s code and price, a point’s coordinates. Writing them by hand means private final fields, a constructor, getters, equals, hashCode and toString, often 40 lines for two fields. Java 16 introduced records to write all of that in one line: record Student(String name, int marks) {}.\n\nA record automatically gets private final fields, a constructor that takes all of them, accessor methods named after the components (s.name(), s.marks(), without get), and equals, hashCode and toString based on all the components. Records are immutable: their fields cannot change after creation, which makes them safe to share and perfect as map keys and set elements.\n\nYou can add validation in a compact constructor, which has no parameter list: record Student(String name, int marks) { Student { if (marks < 0 || marks > 100) throw new IllegalArgumentException("marks"); } }. You can also add extra methods, such as boolean passed() { return marks >= 40; }, and static factory methods.\n\nUse records for data carriers: results returned from methods, rows read from files, messages between parts of a program, and keys in maps. Use normal classes when objects need changing state and behaviour, such as a BankAccount.',
      code: 'import java.util.*;\n\nrecord Student(String name, int marks) {\n    Student {                                          // compact constructor: validation\n        if (marks < 0 || marks > 100) throw new IllegalArgumentException("Invalid marks: " + marks);\n    }\n    boolean passed() { return marks >= 40; }\n}\n\npublic class Records {\n    public static void main(String[] args) {\n        Student a = new Student("Asha", 82);\n        Student b = new Student("Asha", 82);\n        System.out.println(a);\n        System.out.println(a.name() + " " + a.marks() + " passed=" + a.passed());\n        System.out.println(a.equals(b) + " " + (a == b));\n        Set<Student> set = new HashSet<>(List.of(a, b, new Student("Ravi", 35)));\n        System.out.println("Unique students: " + set.size());\n        try {\n            new Student("Kiran", 120);\n        } catch (IllegalArgumentException e) {\n            System.out.println(e.getMessage());\n        }\n    }\n}',
      out: 'Student[name=Asha, marks=82]\nAsha 82 passed=true\ntrue false\nUnique students: 2\nInvalid marks: 120'
    },
    {
      h: '8. Sorting with Comparable and Comparator',
      t: 'Collections.sort(list) and list.sort(...) sort a list. For Strings and numbers the natural order is alphabetical or numeric, because String and Integer implement the Comparable interface. Your own class gets a natural order by implementing Comparable<T> and its compareTo method, as Student did in Module 09.\n\nOften you need several different orders: products by price, by name, by rating. A Comparator is an object that compares two elements, separate from the class itself. Since Java 8, Comparators are built very readably: Comparator.comparing(Product::price) sorts by price, .reversed() flips the order, and .thenComparing(Product::name) breaks ties. Pass the comparator to list.sort(...) or to a TreeSet or TreeMap.\n\nThe double colon syntax, Product::price, is a method reference meaning “call price() on each product”. It is shorthand for a lambda expression, which Module 12 explains. For now, read comparing(Product::price) as “compare by price”.\n\nThe Collections class offers more helpers: Collections.max and min with a comparator, Collections.reverse, shuffle, frequency and unmodifiableList. Together with the Comparator methods, they cover most sorting and ranking tasks you will meet.',
      code: 'import java.util.*;\n\nrecord Product(String name, double price, double rating) {}\n\npublic class Sorting {\n    public static void main(String[] args) {\n        List<Product> items = new ArrayList<>(List.of(\n            new Product("Headphones", 1999, 4.3),\n            new Product("Mouse", 599, 4.5),\n            new Product("Keyboard", 1299, 4.3),\n            new Product("Webcam", 2499, 4.1)));\n        items.sort(Comparator.comparing(Product::price));\n        System.out.println("By price: " + names(items));\n        items.sort(Comparator.comparing(Product::rating).reversed().thenComparing(Product::name));\n        System.out.println("By rating, then name: " + names(items));\n        Product cheapest = Collections.min(items, Comparator.comparing(Product::price));\n        System.out.println("Cheapest: " + cheapest.name());\n        List<String> words = new ArrayList<>(List.of("banana", "Apple", "cherry"));\n        Collections.sort(words);\n        System.out.println(words);\n        words.sort(String.CASE_INSENSITIVE_ORDER);\n        System.out.println(words);\n    }\n\n    static List<String> names(List<Product> list) {\n        List<String> out = new ArrayList<>();\n        for (Product p : list) out.add(p.name());\n        return out;\n    }\n}',
      out: 'By price: [Mouse, Keyboard, Headphones, Webcam]\nBy rating, then name: [Mouse, Headphones, Keyboard, Webcam]\nCheapest: Mouse\n[Apple, banana, cherry]\n[Apple, banana, cherry]'
    }
  ],
  lab: {
    title: 'Hands-on Lab 11: a student registry',
    steps: [
      ['Create a record Student(String roll, String name, String branch, double cgpa).', 'record Student(String roll, String name, String branch, double cgpa) {}', 'A record gives you a constructor, accessors, equals, hashCode and toString for free.'],
      ['Store students in a List and print the count and the topper.', 'List<Student> all = new ArrayList<>();\nall.add(new Student("21CS01", "Asha", "CSE", 9.1));\nall.add(new Student("21EC07", "Ravi", "ECE", 8.4));\nall.add(new Student("21CS14", "Kiran", "CSE", 8.9));\nStudent top = Collections.max(all, Comparator.comparing(Student::cgpa));', 'Collections.max with a comparator finds the highest CGPA in one line.'],
      ['Build a Map from roll number to Student for instant lookup.', 'Map<String, Student> byRoll = new HashMap<>();\nfor (Student s : all) byRoll.put(s.roll(), s);\nSystem.out.println(byRoll.get("21EC07").name());', 'Looking up by key avoids scanning the whole list.'],
      ['Group students by branch with computeIfAbsent and print each branch’s average CGPA.', 'Map<String, List<Student>> byBranch = new TreeMap<>();\nfor (Student s : all) byBranch.computeIfAbsent(s.branch(), k -> new ArrayList<>()).add(s);', 'TreeMap keeps branches in alphabetical order for neat output.'],
      ['Sort the list by branch, then by CGPA descending, and print it.', 'all.sort(Comparator.comparing(Student::branch)\n        .thenComparing(Comparator.comparing(Student::cgpa).reversed()));', 'Combining comparators expresses multi-level sorting clearly.']
    ]
  },
  examples: [
    {
      title: 'Most frequent character',
      code: 'import java.util.*;\n\npublic class Frequency {\n    public static void main(String[] args) {\n        String s = "programming in java";\n        Map<Character, Integer> freq = new LinkedHashMap<>();\n        for (char c : s.toCharArray()) {\n            if (c != \' \') freq.merge(c, 1, Integer::sum);\n        }\n        char best = \' \';\n        int max = 0;\n        for (Map.Entry<Character, Integer> e : freq.entrySet()) {\n            if (e.getValue() > max) { max = e.getValue(); best = e.getKey(); }\n        }\n        System.out.println(freq);\n        System.out.println("Most frequent: \'" + best + "\' x" + max);\n    }\n}',
      out: '{p=1, r=2, o=1, g=2, a=3, m=2, i=2, n=2, j=1, v=1}\nMost frequent: \'a\' x3',
      explanation: 'merge adds 1 to the count of each character, creating the entry the first time. LinkedHashMap keeps the order in which characters first appear, so the output is predictable. One pass over the entries finds the maximum.'
    },
    {
      title: 'A generic stack built on ArrayList',
      code: 'import java.util.ArrayList;\nimport java.util.List;\n\nclass Stack<T> {\n    private final List<T> items = new ArrayList<>();\n    void push(T x) { items.add(x); }\n    T pop() {\n        if (items.isEmpty()) throw new IllegalStateException("stack is empty");\n        return items.remove(items.size() - 1);\n    }\n    T peek() { return items.get(items.size() - 1); }\n    boolean isEmpty() { return items.isEmpty(); }\n}\n\npublic class BracketCheck {\n    public static void main(String[] args) {\n        for (String s : new String[] {"{[()]}", "([)]", "(("}) {\n            System.out.println(s + " balanced? " + balanced(s));\n        }\n    }\n\n    static boolean balanced(String s) {\n        Stack<Character> st = new Stack<>();\n        for (char c : s.toCharArray()) {\n            if ("([{".indexOf(c) >= 0) st.push(c);\n            else {\n                if (st.isEmpty()) return false;\n                char open = st.pop();\n                if ("([{".indexOf(open) != ")]}".indexOf(c)) return false;\n            }\n        }\n        return st.isEmpty();\n    }\n}',
      out: '{[()]} balanced? true\n([)] balanced? false\n(( balanced? false',
      explanation: 'The generic Stack<T> works for any type; here it holds Characters. Each opening bracket is pushed; each closing bracket must match the most recent opening one. This balanced-brackets check is a classic interview problem.'
    }
  ],
  best: [
    'Declare variables and parameters with interfaces: List, Set, Map.',
    'Use ArrayList by default, HashMap/HashSet for fast lookup, Tree versions for sorted order.',
    'Always use generics; never use raw types like List without <...>.',
    'Remove while iterating with Iterator.remove or removeIf.',
    'Use records for immutable data carriers and as map keys.',
    'Build sort orders with Comparator.comparing, reversed and thenComparing.'
  ],
  mistakes: [
    'Calling size on arrays or length on lists (arrays: length, lists: size()).',
    'list.remove(1) on a List<Integer> when you meant the value 1.',
    'Modifying a list inside a for-each loop (ConcurrentModificationException).',
    'Expecting HashMap or HashSet to keep insertion or sorted order.',
    'Using objects without equals/hashCode as HashMap keys.',
    'Adding to List.of(...) results, which are immutable.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Read words until "end" and print them without duplicates in the order first seen.\n2. Count the frequency of each word in a paragraph and print the top three words.\n3. Given two lists of roll numbers, print students in both, in either and only in the first.\n4. Write a generic method swap(List<T> list, int i, int j).\n5. Model a phone book with a TreeMap<String, List<String>> (a person can have several numbers).\n6. Sort a list of employee records by department, then salary descending, then name.'
  },
  mini: {
    title: 'Mini project: inventory manager',
    objective: 'Manage a shop’s inventory with collections instead of arrays.',
    requirements: [
      'A record Item(String code, String name, String category, double price) and a Map<String, Integer> for stock by code.',
      'Add items, restock, sell (with stock checks) and remove discontinued items.',
      'Reports: low-stock items (below 5), total inventory value, items grouped by category.',
      'Sort the full list by category then price, using Comparators.'
    ],
    deliverable: 'Inventory.java with a scripted demo whose output shows every report.'
  },
  takeaways: [
    'Lists are ordered with duplicates; Sets are unique; Maps store key-value pairs.',
    'ArrayList for most lists, HashSet/HashMap for speed, TreeSet/TreeMap for sorted order.',
    'Generics give compile-time type safety; wrapper classes and autoboxing store primitives.',
    'Iterate with for-each; remove with Iterator or removeIf.',
    'Records are concise immutable data classes; Comparators define any sort order.'
  ],
  quickRef: [
    'List<String> l = new ArrayList<>(); add · get · set · remove · size · contains',
    'Set<String> s = new HashSet<>(); · new TreeSet<>() sorted · LinkedHashSet ordered',
    'Map<K,V> m = new HashMap<>(); put · get · getOrDefault · merge · entrySet',
    'record Point(int x, int y) {}',
    'list.sort(Comparator.comparing(P::price).reversed().thenComparing(P::name));'
  ],
  refs: [
    ['Collections trail (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/collections/index.html'],
    ['The Collections Framework (dev.java)', 'https://dev.java/learn/api/collections-framework/'],
    ['Generics (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/generics/index.html'],
    ['Records (dev.java)', 'https://dev.java/learn/records/'],
    ['java.util.Comparator API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html']
  ],
  quiz: [
    ['Which collection does NOT allow duplicate elements?', ['ArrayList', 'LinkedList', 'HashSet', 'ArrayDeque'], 2, 'Sets store each element at most once.'],
    ['What does map.get(key) return when the key is absent?', ['0', 'An exception', 'null', 'An empty String'], 2, 'Use getOrDefault to supply a fallback value.'],
    ['Why write List<String> instead of List?', ['It is faster at run time', 'The compiler checks element types and no casts are needed', 'It allows primitives', 'It sorts the list'], 1, 'Generics give type safety at compile time.'],
    ['Which collection keeps keys in sorted order?', ['HashMap', 'LinkedHashMap', 'TreeMap', 'ArrayList'], 2, 'TreeMap orders keys by their natural order or a Comparator.'],
    ['What does a record automatically provide?', ['Setters', 'Constructor, accessors, equals, hashCode and toString', 'A main method', 'Mutable fields'], 1, 'Records are immutable data classes with generated methods.']
  ],

  skills: ['Use List, Set and Map', 'Choose collection implementations', 'Write generic code', 'Model data with records', 'Sort with Comparators'],
  prereq: ['Module 07: arrays', 'Module 09: interfaces'],
  analogy: 'A List is a queue at a ticket counter: order matters and the same person can join twice. A Set is a guest list at a wedding: each name appears once. A Map is a hostel room register: each room number (key) shows who stays there (value). Generics are the labels on storage boxes that stop you from putting shoes in the spice box.',
  why: 'Business code is mostly about storing, finding, grouping and sorting data, and collections do that work. Choosing HashMap over nested loops can turn hours into milliseconds. ArrayList vs LinkedList, HashMap internals, equals/hashCode and Comparable vs Comparator are among the most asked Java interview questions.',
  workflow: {
    title: 'Choosing the right collection',
    nodes: [
      ['question', 'Ask the question', 'What do you need to do?', 'Problem', 'Main operation', 'Keep order? Avoid duplicates? Look up by key? Sort? The answer decides the family.'],
      ['family', 'Pick the family', 'List, Set or Map', 'Main operation', 'Interface', 'Ordered with duplicates → List. Unique → Set. Lookup by key → Map.'],
      ['impl', 'Pick the implementation', 'Hash, Linked or Tree', 'Interface', 'Concrete class', 'Speed → Hash. Insertion order → Linked. Sorted → Tree. Lists → ArrayList.'],
      ['type', 'Add generics', 'Element and key types', 'Concrete class', 'Type-safe collection', 'Declare List<Student> or Map<String, Integer> so the compiler checks every use.'],
      ['use', 'Use idioms', 'merge, computeIfAbsent, removeIf', 'Collection', 'Clean code', 'Use built-in methods instead of hand-written loops where possible.'],
      ['present', 'Sort and present', 'Comparators', 'Data', 'Ordered output', 'Sort with Comparator.comparing and print in a predictable order.']
    ],
    explanation: 'Decide what you need, choose List, Set or Map, choose the implementation that gives the right speed and order, make it type-safe with generics, use the framework’s idioms and sort for presentation.'
  },
  caseStudy: {
    title: 'Duplicate SMS alerts',
    problem: 'A coaching institute’s system sent some students the same exam reminder three or four times, annoying parents and wasting SMS credits.',
    data: 'Phone numbers were collected from three batch lists into one ArrayList and messaged in a loop.',
    steps: ['Students in several batches appeared in several lists.', 'A developer replaced the ArrayList with a LinkedHashSet of normalized numbers (digits only, last 10).', 'Duplicates disappeared while the original order was kept.', 'A test checked that the set size equals the number of distinct students.'],
    result: 'Each parent received exactly one reminder, and SMS costs dropped by about a third.',
    limitations: 'Normalizing numbers correctly (spaces, +91 prefixes) was as important as using a Set.'
  },
  exercises: [
    { title: 'Set size', objective: 'Understand uniqueness.', problem: 'What is new HashSet<>(List.of(3, 1, 3, 2, 1, 3)).size()?', answer: 3, verify: 'import java.util.*; public class Main { public static void main(String[] a) { System.out.println(new HashSet<>(List.of(3, 1, 3, 2, 1, 3)).size()); } }', hints: ['Count distinct values.'], solution: ['The distinct values are 1, 2 and 3.'], explanation: 'Duplicates are ignored by add.' },
    { title: 'List after removals', type: 'Short answer', objective: 'Trace ArrayList operations.', problem: 'List<Integer> l = new ArrayList<>(List.of(10, 20, 30, 40)); l.remove(1); l.add(0, 5); l.set(2, 99); What does System.out.println(l); print?', accept: ['[5, 10, 99, 40]'], verify: 'import java.util.*; public class Main { public static void main(String[] a) { List<Integer> l = new ArrayList<>(List.of(10, 20, 30, 40)); l.remove(1); l.add(0, 5); l.set(2, 99); System.out.println(l); } }', hints: ['remove(1) removes index 1 (the 20).'], solution: ['[10, 30, 40] → add(0, 5) → [5, 10, 30, 40] → set(2, 99) → [5, 10, 99, 40].'], explanation: 'With an int argument, remove works by index.' },
    { title: 'Counting with merge', objective: 'Use maps for counting.', problem: 'After for (String w : "a b a c a b".split(" ")) m.merge(w, 1, Integer::sum); what is m.get("a")?', answer: 3, verify: 'import java.util.*; public class Main { public static void main(String[] x) { Map<String, Integer> m = new HashMap<>(); for (String w : "a b a c a b".split(" ")) m.merge(w, 1, Integer::sum); System.out.println(m.get("a")); } }', hints: ['Count how many times "a" appears.'], solution: ['"a" appears 3 times.'], explanation: 'merge creates the entry with 1 and adds 1 on every later occurrence.' },
    { title: 'Pick the collection', objective: 'Choose implementations.', problem: 'You need to store usernames, reject duplicates and print them in alphabetical order. Which collection fits best?', options: ['ArrayList<String>', 'HashSet<String>', 'TreeSet<String>', 'HashMap<String, String>'], answer: 2, hints: ['Unique and sorted.'], solution: ['TreeSet stores unique elements in sorted order.'], explanation: 'HashSet would also reject duplicates but has no order.' },
    { title: 'Record equality', type: 'Short answer', objective: 'Understand records.', problem: 'record P(int x, int y) {} What does System.out.println(new P(1, 2).equals(new P(1, 2))); print?', accept: ['true'], verify: 'record P(int x, int y) {} public class Main { public static void main(String[] a) { System.out.println(new P(1, 2).equals(new P(1, 2))); } }', hints: ['Records generate equals from their components.'], solution: ['Both records have the same components, so equals is true.'], explanation: 'A normal class without an equals override would print false.' }
  ],
  checks: [
    ['Which is the best declaration style?', ['ArrayList<String> l = new ArrayList<String>();', 'List<String> l = new ArrayList<>();', 'List l = new ArrayList();', 'Object l = new ArrayList<>();'], 1, 'Interface type on the left, diamond on the right, generics always.'],
    ['What happens when you call add on List.of(1, 2)?', ['It adds the element', 'UnsupportedOperationException', 'Compile error', 'It replaces the last element'], 1, 'List.of creates an immutable list.'],
    ['What must a class override to work correctly as a HashMap key?', ['toString only', 'equals and hashCode', 'compareTo', 'clone'], 1, 'Hash-based collections rely on both methods being consistent.']
  ],
  cheat: ['List: ordered, duplicates · Set: unique · Map: key→value', 'ArrayList · HashSet · HashMap (fast) · Tree* (sorted) · Linked* (insertion order)', 'getOrDefault · merge · computeIfAbsent · removeIf', 'record R(...) {} · Comparator.comparing(...).reversed().thenComparing(...)'],
  next: 'Module 12 adds functional programming: lambda expressions, functional interfaces, method references, the Streams API and Optional.'
};
