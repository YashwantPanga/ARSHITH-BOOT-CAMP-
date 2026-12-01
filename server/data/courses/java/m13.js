export default {
  n: 13,
  title: 'Recursion, Data Structures and Big-O',
  description: 'Thinking recursively, base cases and recursive cases, the call stack and StackOverflowError, classic recursive problems (factorial, Fibonacci, power, palindromes, Towers of Hanoi), recursion on arrays and binary search, merge sort, memoization, analysis of algorithms with Big-O, and building linked lists, stacks, queues and binary search trees by hand.',
  intro: 'Some problems are naturally defined in terms of smaller versions of themselves. The factorial of 5 is 5 times the factorial of 4. A folder’s total size is the size of its files plus the sizes of its subfolders. A family tree consists of a person and the family trees of their children. Recursion is a technique where a method solves a problem by calling itself on a smaller piece of the same problem.\n\nRecursion is also the natural way to work with linked data structures, where objects point to other objects of the same kind: linked lists, trees and graphs. These structures underpin the collections you used in Module 11, file systems, databases, compilers and the HTML of every web page.\n\nIn this module you will learn to think recursively, write recursive methods safely, measure algorithm efficiency with Big-O notation, and build your own linked list, stack, queue and binary search tree. These topics form the core of data structures and algorithms (DSA) rounds in technical interviews.',
  objectives: [
    'Write recursive methods with correct base cases and recursive cases.',
    'Trace recursion on the call stack and avoid StackOverflowError.',
    'Solve classic problems recursively: factorial, power, palindromes, Hanoi and binary search.',
    'Implement merge sort and speed up recursion with memoization.',
    'Analyze algorithms with Big-O notation and compare O(1), O(log n), O(n), O(n log n) and O(n²).',
    'Build a linked list, stack, queue and binary search tree, and traverse a tree recursively.'
  ],
  terms: [
    ['Recursion', 'A technique where a method calls itself to solve a smaller instance of the same problem.'],
    ['Base case', 'The simplest input, solved directly without recursion, which stops the chain of calls.'],
    ['Recursive case', 'The part that breaks the problem into smaller pieces and calls the method again.'],
    ['StackOverflowError', 'The error thrown when recursion goes too deep and the call stack runs out of space.'],
    ['Memoization', 'Storing results of earlier calls so the same subproblem is not solved again.'],
    ['Divide and conquer', 'Splitting a problem into parts, solving each recursively, and combining the results.'],
    ['Big-O notation', 'A way to describe how an algorithm’s running time grows as the input size n grows.'],
    ['Node', 'An object that holds data and references (links) to other nodes.'],
    ['Linked list', 'A chain of nodes where each node points to the next one.'],
    ['Stack', 'A last-in, first-out (LIFO) structure with push and pop.'],
    ['Queue', 'A first-in, first-out (FIFO) structure with enqueue and dequeue.'],
    ['Binary search tree', 'A tree where each node’s left subtree holds smaller values and the right subtree larger ones.']
  ],
  diagramTitle: 'Recursion unfolds on the call stack',
  ascii: '  factorial(4)\n   = 4 * factorial(3)\n          = 3 * factorial(2)\n                 = 2 * factorial(1)\n                        = 1          <- base case: stop\n                 = 2 * 1 = 2\n          = 3 * 2 = 6\n   = 4 * 6 = 24\n\n  Call stack while computing:     | factorial(1) |  <- top\n                                  | factorial(2) |\n                                  | factorial(3) |\n                                  | factorial(4) |\n                                  | main         |\n  Each call waits for the one above it, then multiplies and returns.',
  diagramExplain: 'Every recursive call pushes a new frame onto the call stack with its own n. When the base case returns 1, the frames unwind one by one, each finishing its multiplication. Without a base case the stack keeps growing until StackOverflowError.',
  sections: [
    {
      h: '1. Thinking recursively',
      t: 'A recursive solution has two parts. The base case is the simplest version of the problem, which you can answer immediately: the factorial of 0 or 1 is 1; an empty string is a palindrome; a list with one element is already sorted. The recursive case expresses the answer for a bigger input using the answer for a smaller one: n! = n × (n − 1)!.\n\nTo write a recursive method, trust the recursion. Assume the method already works correctly for smaller inputs, and ask only: how do I use that smaller answer to build the answer for this input? This “leap of faith” feels strange at first, but it is how mathematicians prove things by induction, and it makes recursive code short and clear.\n\nEvery recursive call must move toward the base case. If factorial(n) called factorial(n) or factorial(n + 1), it would never reach the base case. Check two things for every recursive method: is there a base case, and does every recursive call make the problem strictly smaller?\n\nThe example shows three tiny recursive methods. Each is only a few lines, and each follows the same shape: if base case, return directly; otherwise, call yourself on a smaller input and combine.',
      code: 'public class Basics {\n    static long factorial(int n) {\n        if (n <= 1) return 1;               // base case\n        return n * factorial(n - 1);        // recursive case\n    }\n\n    static int sumDigits(int n) {\n        if (n < 10) return n;\n        return n % 10 + sumDigits(n / 10);\n    }\n\n    static String reverse(String s) {\n        if (s.length() <= 1) return s;\n        return reverse(s.substring(1)) + s.charAt(0);\n    }\n\n    public static void main(String[] args) {\n        System.out.println(factorial(5) + " " + factorial(20));\n        System.out.println(sumDigits(98765));\n        System.out.println(reverse("recursion"));\n    }\n}',
      out: '120 2432902008176640000\n35\nnoisrucer'
    },
    {
      h: '2. The call stack and StackOverflowError',
      t: 'Each method call gets a frame on the call stack holding its parameters and local variables. With recursion, many frames of the same method exist at once, each with its own n. factorial(4) waits for factorial(3), which waits for factorial(2), and so on. When the base case returns, the frames unwind in reverse order, completing their pending work.\n\nThe stack has limited space, typically enough for several thousand frames. If recursion goes too deep, either because the base case is missing or wrong, or because the input is genuinely huge, the JVM throws StackOverflowError. For example, a recursive sum of a list of a million numbers will overflow, while a simple loop handles it easily.\n\nAdding a print at the start and end of a recursive method, indented by depth, is a great way to see the stack in action. Tracing calls on paper as a tree, with each call as a box, works just as well and is what interviewers expect you to do on a whiteboard.\n\nEvery recursive method can be rewritten with a loop and, if needed, an explicit stack. Use recursion when it makes the code clearer, especially for trees and divide-and-conquer algorithms; use loops for simple linear repetition, where they are faster and cannot overflow.',
      code: 'public class Trace {\n    static int power(int base, int exp, int depth) {\n        String pad = "  ".repeat(depth);\n        System.out.println(pad + "power(" + base + ", " + exp + ")");\n        int result;\n        if (exp == 0) {\n            result = 1;\n        } else {\n            result = base * power(base, exp - 1, depth + 1);\n        }\n        System.out.println(pad + "= " + result);\n        return result;\n    }\n\n    static int depth = 0;\n    static void dive() { depth++; dive(); }\n\n    public static void main(String[] args) {\n        power(2, 3, 0);\n        try {\n            dive();\n        } catch (StackOverflowError e) {\n            System.out.println("StackOverflowError after more than 1000 calls: " + (depth > 1000));\n        }\n    }\n}',
      out: 'power(2, 3)\n  power(2, 2)\n    power(2, 1)\n      power(2, 0)\n      = 1\n    = 2\n  = 4\n= 8\nStackOverflowError after more than 1000 calls: true'
    },
    {
      h: '3. Classic recursive problems',
      t: 'Some problems are dramatically simpler with recursion. Fast exponentiation computes x to the power n by squaring: x^n = (x^(n/2))², with one extra multiplication when n is odd. Instead of n multiplications it needs only about log₂ n, so 2^30 takes 5 steps rather than 30.\n\nPalindrome checking is natural recursively: a string is a palindrome if its first and last characters match and the middle part is a palindrome. The base case is a string of length 0 or 1.\n\nThe Towers of Hanoi is the classic puzzle that shows recursion’s power. To move n discs from peg A to peg C using B: move n − 1 discs from A to B, move the largest disc from A to C, then move n − 1 discs from B to C. Three lines of code solve a puzzle that is hard to think through by hand, and it always takes 2^n − 1 moves.\n\nBinary search, which you wrote with a loop in Module 07, is also naturally recursive: search the middle, then search the left or right half recursively. Writing the same algorithm both ways is excellent practice and a common interview request.',
      code: 'public class Classics {\n    static long fastPower(long x, int n) {\n        if (n == 0) return 1;\n        long half = fastPower(x, n / 2);\n        return n % 2 == 0 ? half * half : half * half * x;\n    }\n\n    static boolean isPalindrome(String s) {\n        if (s.length() <= 1) return true;\n        return s.charAt(0) == s.charAt(s.length() - 1) && isPalindrome(s.substring(1, s.length() - 1));\n    }\n\n    static int moves = 0;\n    static void hanoi(int n, char from, char via, char to) {\n        if (n == 0) return;\n        hanoi(n - 1, from, to, via);\n        moves++;\n        if (n == 3) System.out.println("Move disc 3 from " + from + " to " + to);\n        hanoi(n - 1, via, from, to);\n    }\n\n    static int binarySearch(int[] a, int target, int lo, int hi) {\n        if (lo > hi) return -1;\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] == target) return mid;\n        return a[mid] < target ? binarySearch(a, target, mid + 1, hi) : binarySearch(a, target, lo, mid - 1);\n    }\n\n    public static void main(String[] args) {\n        System.out.println(fastPower(2, 30) + " " + fastPower(3, 13));\n        System.out.println(isPalindrome("malayalam") + " " + isPalindrome("java"));\n        hanoi(3, \'A\', \'B\', \'C\');\n        System.out.println("Hanoi with 3 discs: " + moves + " moves");\n        int[] sorted = {3, 8, 15, 21, 34, 55, 89};\n        System.out.println(binarySearch(sorted, 34, 0, sorted.length - 1));\n    }\n}',
      out: '1073741824 1594323\ntrue false\nMove disc 3 from A to C\nHanoi with 3 discs: 7 moves\n4'
    },
    {
      h: '4. Memoization and merge sort',
      t: 'The naive recursive Fibonacci, fib(n) = fib(n − 1) + fib(n − 2), is beautifully short but terribly slow. fib(40) calls fib(38) twice, fib(37) three times, and so on, more than 300 million calls in total. The same subproblems are solved again and again. Memoization fixes this by storing each answer the first time it is computed, in an array or map, and returning the stored answer on later calls. fib(40) then needs only 40 real computations.\n\nThis idea, solving overlapping subproblems once and reusing the results, is the basis of dynamic programming, a major interview topic. Many DP solutions start life as a recursive method with memoization.\n\nMerge sort is the classic divide-and-conquer algorithm. Split the array into two halves, sort each half recursively, and merge the two sorted halves into one sorted array by repeatedly taking the smaller front element. The base case is an array of length 0 or 1. Merge sort always takes about n log n steps, far faster than the n² of bubble or selection sort: for a million elements that is about 20 million steps instead of a trillion.\n\nJava’s Arrays.sort for objects and Collections.sort use a refined merge sort (TimSort), which is also stable: equal elements keep their original order. That is why sorting students by marks keeps students with equal marks in their original order.',
      code: 'import java.util.Arrays;\n\npublic class DivideConquer {\n    static long calls = 0;\n    static long fibSlow(int n) { calls++; return n < 2 ? n : fibSlow(n - 1) + fibSlow(n - 2); }\n\n    static long[] memo = new long[91];\n    static long fibFast(int n) {\n        if (n < 2) return n;\n        if (memo[n] != 0) return memo[n];\n        return memo[n] = fibFast(n - 1) + fibFast(n - 2);\n    }\n\n    static void mergeSort(int[] a) {\n        if (a.length < 2) return;\n        int mid = a.length / 2;\n        int[] left = Arrays.copyOfRange(a, 0, mid);\n        int[] right = Arrays.copyOfRange(a, mid, a.length);\n        mergeSort(left);\n        mergeSort(right);\n        int i = 0, j = 0, k = 0;\n        while (i < left.length && j < right.length) a[k++] = left[i] <= right[j] ? left[i++] : right[j++];\n        while (i < left.length) a[k++] = left[i++];\n        while (j < right.length) a[k++] = right[j++];\n    }\n\n    public static void main(String[] args) {\n        System.out.println("fibSlow(25) = " + fibSlow(25) + " using " + calls + " calls");\n        System.out.println("fibFast(90) = " + fibFast(90));\n        int[] data = {38, 27, 43, 3, 9, 82, 10};\n        mergeSort(data);\n        System.out.println(Arrays.toString(data));\n    }\n}',
      out: 'fibSlow(25) = 75025 using 242785 calls\nfibFast(90) = 2880067194370816120\n[3, 9, 10, 27, 38, 43, 82]'
    },
    {
      h: '5. Big-O: measuring efficiency',
      t: 'Two correct programs can differ enormously in speed. Big-O notation describes how the number of steps grows as the input size n grows, ignoring constant factors and small details. It answers the question that matters at scale: if the data becomes ten times bigger, how much slower does the program get?\n\nO(1), constant time, does not depend on n: reading arr[i], HashMap.get. O(log n), logarithmic, halves the problem at each step: binary search, operations on a balanced tree. O(n), linear, looks at each element once: linear search, summing an array. O(n log n) is the best possible for general comparison sorting: merge sort, Arrays.sort. O(n²), quadratic, typically comes from two nested loops over the data: bubble sort, comparing every pair. O(2^n), exponential, appears in naive recursion like fibSlow and is hopeless beyond small n.\n\nTo estimate Big-O, count how many times the innermost statement runs as a function of n and keep only the fastest-growing term. A loop inside a loop over the same data is n × n = O(n²). A loop that halves its range is O(log n). Two loops one after another are O(n) + O(n) = O(n).\n\nBig-O also applies to memory (space complexity). Merge sort uses O(n) extra memory for its temporary arrays, while selection sort uses O(1). In interviews, state both the time and space complexity of every solution you propose.',
      table: [
        ['Big-O', 'Name', 'n = 1,000', 'n = 1,000,000', 'Example'],
        ['O(1)', 'Constant', '1', '1', 'Array index, HashMap.get'],
        ['O(log n)', 'Logarithmic', '~10', '~20', 'Binary search, TreeMap.get'],
        ['O(n)', 'Linear', '1,000', '1,000,000', 'Linear search, sum of a list'],
        ['O(n log n)', 'Linearithmic', '~10,000', '~20,000,000', 'Merge sort, Arrays.sort'],
        ['O(n²)', 'Quadratic', '1,000,000', '10^12 (too slow)', 'Bubble sort, all pairs'],
        ['O(2^n)', 'Exponential', 'astronomical', 'impossible', 'Naive recursive Fibonacci']
      ]
    },
    {
      h: '6. Building a linked list',
      t: 'A linked list is a chain of nodes. Each node is a small object holding a value and a reference to the next node; the last node’s next is null. The list itself only needs a reference to the first node, called the head. Unlike an array, the nodes can be anywhere in memory, and the list can grow one node at a time without copying.\n\nAdding at the front is O(1): create a node whose next is the current head, then make it the new head. Walking the list uses a loop: start with current = head and repeat current = current.next until current is null. Finding or removing a value is O(n), because you may have to walk the whole chain. Removing a node means making the previous node’s next skip over it.\n\nNotice that Node is a class whose field has the type Node, a self-referential class. This is the essence of linked data structures. It is also why recursion fits them so well: a list is either empty, or a node followed by a smaller list.\n\nWriting a linked list by hand is a classic exercise and interview topic (reverse a linked list, find the middle, detect a cycle). In real projects you use java.util.LinkedList or, more often, ArrayList, but understanding nodes and references makes every other data structure easier.',
      code: 'public class MyLinkedList {\n    private static class Node {\n        int value;\n        Node next;\n        Node(int value, Node next) { this.value = value; this.next = next; }\n    }\n\n    private Node head;\n    private int size;\n\n    void addFirst(int v) { head = new Node(v, head); size++; }\n\n    void addLast(int v) {\n        if (head == null) { addFirst(v); return; }\n        Node cur = head;\n        while (cur.next != null) cur = cur.next;\n        cur.next = new Node(v, null);\n        size++;\n    }\n\n    boolean remove(int v) {\n        if (head == null) return false;\n        if (head.value == v) { head = head.next; size--; return true; }\n        for (Node cur = head; cur.next != null; cur = cur.next) {\n            if (cur.next.value == v) { cur.next = cur.next.next; size--; return true; }\n        }\n        return false;\n    }\n\n    void reverse() {\n        Node prev = null, cur = head;\n        while (cur != null) {\n            Node next = cur.next;\n            cur.next = prev;\n            prev = cur;\n            cur = next;\n        }\n        head = prev;\n    }\n\n    @Override public String toString() {\n        StringBuilder sb = new StringBuilder("[");\n        for (Node cur = head; cur != null; cur = cur.next) sb.append(cur.value).append(cur.next != null ? " -> " : "");\n        return sb.append("]").toString();\n    }\n\n    public static void main(String[] args) {\n        MyLinkedList list = new MyLinkedList();\n        list.addLast(10); list.addLast(20); list.addLast(30); list.addFirst(5);\n        System.out.println(list + " size " + list.size);\n        list.remove(20);\n        System.out.println(list);\n        list.reverse();\n        System.out.println(list);\n    }\n}',
      out: '[5 -> 10 -> 20 -> 30] size 4\n[5 -> 10 -> 30]\n[30 -> 10 -> 5]'
    },
    {
      h: '7. Stacks and queues',
      t: 'A stack is last-in, first-out (LIFO), like a stack of plates: you add (push) and remove (pop) only at the top. Stacks are everywhere: the call stack, the Undo button, the browser’s Back button, checking balanced brackets and evaluating expressions. All operations are O(1).\n\nA queue is first-in, first-out (FIFO), like a line at a ticket counter: you add (enqueue) at the back and remove (dequeue) from the front. Queues model waiting: print jobs, customer support tickets, tasks for a thread pool, and the breadth-first search of a graph. A priority queue (java.util.PriorityQueue) always removes the smallest or highest-priority element next, which is how hospital triage or task schedulers work.\n\nBoth can be built on a linked list: a stack pushes and pops at the head; a queue keeps references to both head and tail so it can add at the tail and remove at the head in O(1). In real code, use ArrayDeque for both stacks and queues; it is faster than the old Stack class and LinkedList.\n\nThe example implements a stack with nodes and uses ArrayDeque as a queue to simulate a ticket counter, then uses a PriorityQueue to process tasks by priority.',
      code: 'import java.util.*;\n\npublic class StacksQueues {\n    static class IntStack {\n        private static class Node { int v; Node next; Node(int v, Node n) { this.v = v; next = n; } }\n        private Node top;\n        void push(int v) { top = new Node(v, top); }\n        int pop() {\n            if (top == null) throw new IllegalStateException("empty stack");\n            int v = top.v; top = top.next; return v;\n        }\n        boolean isEmpty() { return top == null; }\n    }\n\n    public static void main(String[] args) {\n        IntStack s = new IntStack();\n        for (int x : new int[] {1, 2, 3}) s.push(x);\n        System.out.print("Stack pops: ");\n        while (!s.isEmpty()) System.out.print(s.pop() + " ");\n        System.out.println();\n        Queue<String> counter = new ArrayDeque<>();\n        counter.offer("Asha"); counter.offer("Ravi"); counter.offer("Kiran");\n        System.out.println("Serving " + counter.poll() + ", next " + counter.peek() + ", waiting " + counter.size());\n        PriorityQueue<Integer> tasks = new PriorityQueue<>(List.of(5, 1, 4, 2, 3));\n        System.out.print("By priority: ");\n        while (!tasks.isEmpty()) System.out.print(tasks.poll() + " ");\n        System.out.println();\n    }\n}',
      out: 'Stack pops: 3 2 1\nServing Asha, next Ravi, waiting 2\nBy priority: 1 2 3 4 5'
    },
    {
      h: '8. Binary search trees',
      t: 'A binary tree is a structure where each node has up to two children, left and right. In a binary search tree (BST), every value in a node’s left subtree is smaller than the node, and every value in its right subtree is larger. This ordering lets you search like binary search: compare with the root, then go left or right, discarding half of the remaining tree at each step when the tree is balanced.\n\nInsertion follows the same path: compare, go left or right until you reach an empty spot, and place the new node there. Recursion makes this very short: insert into the left subtree if smaller, the right subtree if larger. Searching, finding the minimum (keep going left) and the maximum (keep going right) are equally simple.\n\nTraversal means visiting every node. In-order traversal (left subtree, node, right subtree) of a BST visits values in sorted order, which is a neat way to sort. Pre-order (node, left, right) and post-order (left, right, node) are used to copy and to delete trees. Counting nodes or computing the tree’s height are natural recursive one-liners.\n\nIf values are inserted in sorted order, a plain BST degenerates into a long chain, and operations become O(n). Self-balancing trees fix this; Java’s TreeMap and TreeSet use a red-black tree, guaranteeing O(log n) operations. Trees also model folders, HTML documents, organization charts and decision logic.',
      code: 'public class BST {\n    private static class Node {\n        int key; Node left, right;\n        Node(int key) { this.key = key; }\n    }\n    private Node root;\n\n    void insert(int key) { root = insert(root, key); }\n    private Node insert(Node n, int key) {\n        if (n == null) return new Node(key);\n        if (key < n.key) n.left = insert(n.left, key);\n        else if (key > n.key) n.right = insert(n.right, key);\n        return n;                                   // duplicates are ignored\n    }\n\n    boolean contains(int key) {\n        Node n = root;\n        while (n != null) {\n            if (key == n.key) return true;\n            n = key < n.key ? n.left : n.right;\n        }\n        return false;\n    }\n\n    void inOrder(Node n, StringBuilder out) {\n        if (n == null) return;\n        inOrder(n.left, out);\n        out.append(n.key).append(\' \');\n        inOrder(n.right, out);\n    }\n\n    int height(Node n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }\n    int count(Node n) { return n == null ? 0 : 1 + count(n.left) + count(n.right); }\n\n    public static void main(String[] args) {\n        BST t = new BST();\n        for (int k : new int[] {50, 30, 70, 20, 40, 60, 80, 35}) t.insert(k);\n        StringBuilder sb = new StringBuilder();\n        t.inOrder(t.root, sb);\n        System.out.println("In-order: " + sb.toString().trim());\n        System.out.println("contains 60? " + t.contains(60) + ", contains 65? " + t.contains(65));\n        System.out.println("nodes " + t.count(t.root) + ", height " + t.height(t.root));\n    }\n}',
      out: 'In-order: 20 30 35 40 50 60 70 80\ncontains 60? true, contains 65? false\nnodes 8, height 4'
    }
  ],
  lab: {
    title: 'Hands-on Lab 13: recursion and structures workout',
    steps: [
      ['Write a recursive method count(String s, char c) that counts occurrences of c.', 'static int count(String s, char c) {\n    if (s.isEmpty()) return 0;\n    return (s.charAt(0) == c ? 1 : 0) + count(s.substring(1), c);\n}', 'count("banana", \'a\') is 3. The base case is the empty string.'],
      ['Write a recursive method that prints all subsets of "abc".', 'static void subsets(String rest, String chosen) {\n    if (rest.isEmpty()) { System.out.println("{" + chosen + "}"); return; }\n    subsets(rest.substring(1), chosen + rest.charAt(0));   // include\n    subsets(rest.substring(1), chosen);                     // exclude\n}', 'Each character is either included or not, giving 2^3 = 8 subsets. This include/exclude pattern solves many backtracking problems.'],
      ['Time naive and memoized Fibonacci for n = 40.', 'long t0 = System.nanoTime();\nlong a = fibSlow(40);\nlong t1 = System.nanoTime();\nlong b = fibFast(40);\nlong t2 = System.nanoTime();\nSystem.out.printf("slow %d ms, fast %d ms%n", (t1 - t0) / 1_000_000, (t2 - t1) / 1_000_000);', 'The slow version takes noticeable time; the memoized one is instant. Both return 102334155.'],
      ['Add a size() and a contains(int) method to MyLinkedList, and a recursive printReverse.', 'void printReverse(Node n) {\n    if (n == null) return;\n    printReverse(n.next);\n    System.out.print(n.value + " ");\n}', 'Printing after the recursive call prints the list backwards without changing it.'],
      ['Insert 1, 2, 3, 4, 5 into the BST in sorted order and print its height.', 'for (int k = 1; k <= 5; k++) t.insert(k);\nSystem.out.println(t.height(t.root));   // 5', 'The tree becomes a chain of height 5: a degenerate BST. Balanced trees such as TreeMap avoid this.']
    ]
  },
  examples: [
    {
      title: 'Permutations with backtracking',
      code: 'import java.util.*;\n\npublic class Permutations {\n    public static void main(String[] args) {\n        List<String> out = new ArrayList<>();\n        permute("", "abc", out);\n        System.out.println(out + " (" + out.size() + ")");\n    }\n\n    static void permute(String prefix, String rest, List<String> out) {\n        if (rest.isEmpty()) {\n            out.add(prefix);\n            return;\n        }\n        for (int i = 0; i < rest.length(); i++) {\n            permute(prefix + rest.charAt(i), rest.substring(0, i) + rest.substring(i + 1), out);\n        }\n    }\n}',
      out: '[abc, acb, bac, bca, cab, cba] (6)',
      explanation: 'At each level, every remaining character takes a turn being placed next. When no characters remain, one full permutation is complete. n characters give n! permutations, an O(n!) algorithm, so it is only usable for small n.'
    },
    {
      title: 'Counting steps to compare complexities',
      code: 'public class Growth {\n    public static void main(String[] args) {\n        for (int n : new int[] {10, 100, 1000}) {\n            long linear = 0, quadratic = 0, logarithmic = 0;\n            for (int i = 0; i < n; i++) linear++;\n            for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) quadratic++;\n            for (int i = n; i > 1; i /= 2) logarithmic++;\n            System.out.printf("n=%-5d log:%-3d linear:%-5d quadratic:%d%n", n, logarithmic, linear, quadratic);\n        }\n    }\n}',
      out: 'n=10    log:3   linear:10    quadratic:100\nn=100   log:6   linear:100   quadratic:10000\nn=1000  log:9   linear:1000  quadratic:1000000',
      explanation: 'Counting how many times the innermost statement runs shows Big-O directly. When n grows 100 times, the logarithmic count barely grows, the linear count grows 100 times and the quadratic count grows 10,000 times.'
    }
  ],
  best: [
    'Write the base case first and make sure every recursive call moves toward it.',
    'Trust the recursion: assume smaller calls work and focus on combining their results.',
    'Use memoization when the same subproblems repeat.',
    'Prefer loops for simple linear repetition over large inputs to avoid StackOverflowError.',
    'State time and space complexity for every algorithm you write.',
    'Use ArrayDeque for stacks and queues, TreeMap/TreeSet for balanced trees in real code.'
  ],
  mistakes: [
    'Missing or unreachable base case, causing StackOverflowError.',
    'Recursive calls that do not shrink the problem (f(n) calling f(n)).',
    'Exponential naive recursion such as fib without memoization.',
    'Losing the rest of a linked list by changing next before saving it.',
    'Forgetting to update head when removing the first node.',
    'Assuming a BST is always balanced and O(log n).'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write recursive gcd(a, b), power(x, n) and a recursive sum of an int array.\n2. Recursively check whether an array is sorted.\n3. Print all binary strings of length n using recursion.\n4. Find the middle node of a linked list in one pass (slow and fast pointers).\n5. Implement a queue with two stacks and analyze its complexity.\n6. Add min(), max() and a level-order (breadth-first) traversal to the BST using a queue.'
  },
  mini: {
    title: 'Mini project: contact directory with a BST',
    objective: 'Store contacts in a binary search tree keyed by name.',
    requirements: [
      'Node holds a name (key) and a phone number; insert, search and update by name.',
      'Print all contacts alphabetically with in-order traversal.',
      'Support prefix search: print all names starting with a given prefix.',
      'Report the tree’s height and the number of contacts, and compare with a TreeMap version.'
    ],
    deliverable: 'ContactTree.java with a demo and a short note on the Big-O of each operation.'
  },
  takeaways: [
    'Recursion = base case + recursive case that shrinks the problem.',
    'Each call uses a stack frame; too deep → StackOverflowError.',
    'Memoization removes repeated work; merge sort is O(n log n) divide and conquer.',
    'Big-O: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2^n).',
    'Linked lists, stacks, queues and BSTs are built from nodes and references.'
  ],
  quickRef: [
    'if (base) return answer; return combine(f(smaller));',
    'memo[n] != 0 ? memo[n] : (memo[n] = ...)',
    'Node { int v; Node next; } · head = new Node(v, head);',
    'Stack: push/pop (LIFO) · Queue: offer/poll (FIFO) · ArrayDeque',
    'BST: left < node < right · in-order = sorted'
  ],
  refs: [
    ['Recursion (Khan Academy)', 'https://www.khanacademy.org/computing/computer-science/algorithms/recursive-algorithms/a/recursion'],
    ['Big-O notation (Khan Academy)', 'https://www.khanacademy.org/computing/computer-science/algorithms/asymptotic-notation/a/big-o-notation'],
    ['Data structure visualizations (VisuAlgo)', 'https://visualgo.net/en'],
    ['java.util.ArrayDeque API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html'],
    ['java.util.PriorityQueue API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html']
  ],
  quiz: [
    ['What happens if a recursive method has no reachable base case?', ['It returns 0', 'It runs until StackOverflowError', 'The compiler fixes it', 'It returns null'], 1, 'Calls pile up on the stack until it overflows.'],
    ['What is the time complexity of binary search?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 1, 'Each step halves the search range.'],
    ['Which structure is last-in, first-out?', ['Queue', 'Stack', 'Linked list', 'Priority queue'], 1, 'A stack pops the most recently pushed element.'],
    ['What does an in-order traversal of a binary search tree produce?', ['Random order', 'Sorted order', 'Reverse insertion order', 'Level order'], 1, 'Left subtree, node, right subtree visits keys in ascending order.'],
    ['Why is naive recursive Fibonacci slow?', ['Recursion is always slow', 'It solves the same subproblems many times (exponential calls)', 'It uses long', 'It has no base case'], 1, 'Memoization reduces it to linear time.']
  ],

  skills: ['Write recursive solutions', 'Use memoization', 'Analyze Big-O', 'Build linked lists, stacks and queues', 'Implement binary search trees'],
  prereq: ['Module 06: methods and the call stack', 'Module 08: classes and references', 'Module 11: collections'],
  analogy: 'Recursion is like Russian nesting dolls: to see the smallest doll, you open a doll and do the same thing with the doll inside, until you reach the one that does not open (the base case). A linked list is a treasure hunt where each clue tells you where the next clue is hidden.',
  why: 'Data structures and algorithms rounds decide most product-company interviews. Recursion, linked lists, stacks, queues, trees and complexity analysis appear in nearly every one, and understanding them lets you choose the right collection and avoid code that collapses at scale.',
  workflow: {
    title: 'Solving a problem recursively',
    nodes: [
      ['define', 'Define', 'What does f(input) return?', 'Problem', 'Method contract', 'Write the method signature and a one-line promise of what it returns.'],
      ['base', 'Base case', 'Smallest input', 'Contract', 'Direct answer', 'Find inputs you can answer immediately: 0, 1, empty, null node.'],
      ['shrink', 'Shrink', 'Make it smaller', 'Bigger input', 'Smaller subproblem(s)', 'Choose how to reduce: n−1, half, the rest of the string, a child subtree.'],
      ['combine', 'Combine', 'Build the answer', 'Sub-answers', 'Answer for input', 'Trust that the recursive calls work and combine their results.'],
      ['optimize', 'Optimize', 'Memoize repeated work', 'Recursion tree', 'Fast solution', 'If subproblems repeat, store results in an array or map.'],
      ['analyze', 'Analyze', 'Time, space, depth', 'Algorithm', 'Big-O and limits', 'Estimate calls and stack depth; switch to a loop if depth may be huge.']
    ],
    explanation: 'Define the contract, find the base case, shrink the problem, combine results, memoize repeated work and analyze complexity. The same steps work for lists, trees and divide-and-conquer algorithms.'
  },
  caseStudy: {
    title: 'The leaderboard that froze on exam day',
    problem: 'An online test platform recalculated ranks after every submission by comparing every student with every other student.',
    data: '20,000 students, so each recalculation made about 400 million comparisons: an O(n²) algorithm.',
    steps: ['Engineers profiled the server and found the nested comparison loop.', 'They kept scores in a TreeMap from score to count, giving O(log n) updates.', 'A student’s rank became the number of higher scores, computed from the tree.', 'Load tests with 50,000 simulated students confirmed smooth performance.'],
    result: 'Rank updates dropped from seconds to under a millisecond, and the leaderboard stayed live during the exam.',
    limitations: 'Real systems may also cache results or use databases with indexes; the lesson is to replace O(n²) work with a better data structure.'
  },
  exercises: [
    { title: 'Trace recursion', objective: 'Follow recursive calls.', problem: 'static int f(int n) { return n == 0 ? 0 : n % 10 + f(n / 10); } What is f(4096)?', answer: 19, verify: 'public class Main { static int f(int n) { return n == 0 ? 0 : n % 10 + f(n / 10); } public static void main(String[] a) { System.out.println(f(4096)); } }', hints: ['It adds the digits.'], solution: ['6 + 9 + 0 + 4 = 19.'], explanation: 'Each call handles the last digit and recurses on the rest.' },
    { title: 'Hanoi moves', objective: 'Know a classic result.', problem: 'How many moves does the Towers of Hanoi need for 5 discs?', answer: 31, verify: 'public class Main { static long h(int n) { return n == 0 ? 0 : 2 * h(n - 1) + 1; } public static void main(String[] a) { System.out.println(h(5)); } }', hints: ['The formula is 2^n − 1.'], solution: ['2^5 − 1 = 31.'], explanation: 'Each extra disc doubles the work and adds one move.' },
    { title: 'Stack order', type: 'Short answer', objective: 'Understand LIFO.', problem: 'Deque<Integer> s = new ArrayDeque<>(); s.push(1); s.push(2); s.push(3); s.pop(); s.push(4); What does System.out.println(s.pop() + "" + s.pop()); print?', accept: ['42'], verify: 'import java.util.*; public class Main { public static void main(String[] a) { Deque<Integer> s = new ArrayDeque<>(); s.push(1); s.push(2); s.push(3); s.pop(); s.push(4); System.out.println(s.pop() + "" + s.pop()); } }', hints: ['After the first pop, the stack top is 2.'], solution: ['Stack: 1,2,3 → pop 3 → 1,2 → push 4 → 1,2,4.', 'Pops give 4 then 2.'], explanation: 'The last element pushed is the first popped.' },
    { title: 'Complexity of nested loops', objective: 'Estimate Big-O.', problem: 'for (int i = 0; i < n; i++) for (int j = i; j < n; j++) count++; What is the time complexity?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2^n)'], answer: 2, hints: ['The inner loop runs n, n−1, ..., 1 times.'], solution: ['n + (n−1) + ... + 1 = n(n+1)/2, which grows like n².'], explanation: 'Constant factors such as 1/2 are dropped in Big-O.' },
    { title: 'BST in-order', type: 'Short answer', objective: 'Know tree traversal.', problem: 'Insert 8, 3, 10, 1, 6 into an empty BST. What does an in-order traversal print? Answer with spaces between numbers.', accept: ['1 3 6 8 10'], hints: ['In-order of a BST is sorted.'], solution: ['Sorted keys: 1 3 6 8 10.'], explanation: 'This is why TreeSet iterates in sorted order.' }
  ],
  checks: [
    ['Which technique stores results of subproblems to avoid recomputation?', ['Backtracking', 'Memoization', 'Hashing', 'Polymorphism'], 1, 'Memoization caches results of earlier calls.'],
    ['What is the time complexity of adding at the head of a linked list?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Only the new node and the head reference change.'],
    ['Merge sort’s time complexity is:', ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], 1, 'log n levels of splitting, each doing O(n) merging work.']
  ],
  cheat: ['base case + smaller recursive call', 'memoize repeated subproblems', 'O(1) < O(log n) < O(n) < O(n log n) < O(n²)', 'Stack LIFO · Queue FIFO · BST left<node<right'],
  next: 'Module 14 works with files and data: reading and writing text files, CSV processing, the java.nio.file API, directories and object serialization.'
};
