export default {
  n: 7,
  title: 'Arrays, Searching and Sorting',
  description: 'Creating and initializing arrays, indexes and length, default values, traversing with for and for-each, arrays as references, passing arrays to and from methods, copying, the Arrays utility class, linear and binary search, selection, bubble and insertion sort, two-dimensional arrays and varargs.',
  intro: 'So far each variable has held one value. But programs usually handle collections: the marks of 60 students, the prices of 500 products, a week of temperatures, a 9 × 9 Sudoku board. Creating 60 separate variables named marks1 to marks60 would be absurd. An array stores many values of the same type under one name, each reachable by its position.\n\nArrays are the most basic data structure in programming, and almost every other structure, including ArrayList, HashMap and strings themselves, is built on them. They are also the favourite topic of coding interviews: reversing an array, finding duplicates, rotating, merging and the two-pointer technique all start here.\n\nIn this module you will create and process arrays, understand why an array variable is a reference, pass arrays to methods, and implement the classic searching and sorting algorithms by hand before using Java’s built-in tools. You will finish with two-dimensional arrays for tables and grids.',
  objectives: [
    'Create, initialize and traverse arrays with for and for-each loops.',
    'Explain array references, default values and ArrayIndexOutOfBoundsException.',
    'Pass arrays to methods, return them, and copy them correctly.',
    'Use the Arrays class: toString, sort, fill, copyOf, equals and binarySearch.',
    'Implement linear search, binary search, selection sort, bubble sort and insertion sort.',
    'Create and process two-dimensional arrays and use varargs parameters.'
  ],
  terms: [
    ['Array', 'A fixed-size, ordered collection of values of the same type, stored together in memory.'],
    ['Element', 'One value stored in an array.'],
    ['Index', 'The position of an element, from 0 to length - 1.'],
    ['length', 'The number of elements in an array, read as arr.length (no parentheses).'],
    ['Default value', 'The value array elements get automatically: 0, 0.0, false, \'\\u0000\' or null.'],
    ['Traversal', 'Visiting every element of an array, usually with a loop.'],
    ['Reference', 'The address of the array object; an array variable holds a reference, not the elements themselves.'],
    ['Linear search', 'Checking elements one by one until the target is found.'],
    ['Binary search', 'Repeatedly halving a sorted array to find a target quickly.'],
    ['Sorting', 'Arranging elements in order, such as ascending numbers or alphabetical names.'],
    ['2D array', 'An array of arrays, used for tables with rows and columns.'],
    ['Varargs', 'A parameter written type... name that accepts any number of arguments as an array.']
  ],
  diagramTitle: 'An array in memory',
  ascii: '  int[] marks = {72, 88, 65, 91, 54};\n\n  marks (reference) ----+\n                         v\n           index:   0     1     2     3     4\n                 +-----+-----+-----+-----+-----+\n                 | 72  | 88  | 65  | 91  | 54  |   length = 5\n                 +-----+-----+-----+-----+-----+\n\n  marks[0] = 72      marks[marks.length - 1] = 54\n  marks[5]  -> ArrayIndexOutOfBoundsException\n\n  int[] copy = marks;   // copies the REFERENCE: both names, one array',
  diagramExplain: 'The array’s elements sit next to each other in memory, numbered from 0. The variable marks holds a reference (an arrow) to this block. Assigning it to another variable copies only the arrow, so both variables see and change the same elements.',
  sections: [
    {
      h: '1. Creating arrays',
      t: 'An array is declared with square brackets after the element type: int[] marks;. Declaring it does not create the array; it only creates a variable that can refer to one. You create the array with new and a size: marks = new int[5];, or both at once: int[] marks = new int[5];. Once created, an array’s size can never change.\n\nIf you already know the values, use an initializer list: int[] marks = {72, 88, 65, 91, 54};. Java counts the values and creates an array of exactly that size. This works for any type: String[] days = {"Mon", "Tue", "Wed"}; or double[] prices = {49.5, 120.0};.\n\nElements are accessed with an index in square brackets: marks[0] is the first element and marks[marks.length - 1] is the last. You can read and assign them like ordinary variables: marks[2] = 70; marks[3]++;. Using an index below 0 or at or beyond length throws ArrayIndexOutOfBoundsException, which you will see often while learning.\n\nArrays created with new are filled with default values: 0 for numbers, 0.0 for doubles, false for booleans, the null character for chars, and null for object types such as String. So new String[3] is three nulls, not three empty Strings, and calling a method on one of them throws NullPointerException.',
      code: 'import java.util.Arrays;\n\npublic class CreateArrays {\n    public static void main(String[] args) {\n        int[] marks = {72, 88, 65, 91, 54};\n        System.out.println("First: " + marks[0] + ", last: " + marks[marks.length - 1]);\n        marks[2] = 70;\n        marks[4]++;\n        System.out.println(Arrays.toString(marks));\n        double[] prices = new double[3];\n        boolean[] present = new boolean[2];\n        String[] names = new String[2];\n        System.out.println(Arrays.toString(prices) + " " + Arrays.toString(present) + " " + Arrays.toString(names));\n        System.out.println("Length: " + marks.length);\n    }\n}',
      out: 'First: 72, last: 54\n[72, 88, 70, 91, 55]\n[0.0, 0.0, 0.0] [false, false] [null, null]\nLength: 5'
    },
    {
      h: '2. Traversing arrays: for and for-each',
      t: 'To process every element, loop over the indexes from 0 to length - 1: for (int i = 0; i < marks.length; i++). Always use arr.length rather than a hard-coded number, so the loop stays correct if the array size changes. Notice the condition i < length, not i <= length; the second form reads one element past the end.\n\nWhen you only need the values and not their positions, the enhanced for loop (for-each) is cleaner: for (int m : marks) reads “for each m in marks”. It cannot go out of bounds, but it has limits: you do not know the index, you cannot change the array’s elements through m (m is a copy for primitives), and you always go from first to last.\n\nUse the indexed for loop when you need the index, want to modify elements, need to look at neighbours (arr[i] and arr[i + 1]), or walk backwards. Use for-each for reading and summarizing.\n\nArrays.toString(arr) builds a readable String such as [72, 88, 65]. Printing an array directly with println(arr) prints something like [I@1b6d3586, the type and a hash code, which is a common surprise for beginners.',
      code: 'import java.util.Arrays;\n\npublic class Traverse {\n    public static void main(String[] args) {\n        int[] temps = {31, 34, 29, 36, 33, 28, 30};\n        int sum = 0, hotDays = 0;\n        for (int t : temps) {                       // for-each: read only\n            sum += t;\n            if (t >= 33) hotDays++;\n        }\n        System.out.printf("Average %.1f, hot days %d%n", (double) sum / temps.length, hotDays);\n        for (int i = 1; i < temps.length; i++) {    // indexed: neighbours\n            if (temps[i] - temps[i - 1] >= 5) {\n                System.out.println("Big jump on day " + (i + 1));\n            }\n        }\n        for (int i = 0; i < temps.length; i++) temps[i] += 1;   // modify\n        System.out.println(Arrays.toString(temps));\n        for (int i = temps.length - 1; i >= 0; i--) System.out.print(temps[i] + " ");\n        System.out.println();\n    }\n}',
      out: 'Average 31.6, hot days 3\nBig jump on day 4\n[32, 35, 30, 37, 34, 29, 31]\n31 29 34 37 30 35 32'
    },
    {
      h: '3. Arrays are references',
      t: 'An array variable does not contain the elements; it contains a reference to the array object, which lives in a memory area called the heap. This has important consequences. int[] b = a; does not copy the array. It copies the reference, so a and b are two names for the same array. Changing b[0] changes a[0] too.\n\nTo make an independent copy, create a new array and copy the elements: int[] copy = Arrays.copyOf(a, a.length); or a.clone(). Arrays.copyOf can also make the copy longer (padding with default values) or shorter, which is how you “resize” an array: create a bigger one and copy.\n\nComparing arrays with == checks whether two variables refer to the same array, not whether the contents match. Use Arrays.equals(a, b) to compare contents. This is the same lesson as with Strings: == compares references, equals compares content.\n\nBecause methods receive a copy of the reference, a method can change the elements of an array passed to it, and the caller will see the change. This is very useful (a sort method sorts your array in place) but can also surprise you, so document methods that modify their arguments.',
      code: 'import java.util.Arrays;\n\npublic class References {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3};\n        int[] b = a;                 // same array, two names\n        b[0] = 99;\n        System.out.println("a = " + Arrays.toString(a));\n        int[] c = Arrays.copyOf(a, a.length);   // independent copy\n        c[1] = 50;\n        System.out.println("a = " + Arrays.toString(a) + ", c = " + Arrays.toString(c));\n        int[] bigger = Arrays.copyOf(a, 5);\n        System.out.println("bigger = " + Arrays.toString(bigger));\n        int[] d = {99, 2, 3};\n        System.out.println((a == d) + " " + Arrays.equals(a, d));\n    }\n}',
      out: 'a = [99, 2, 3]\na = [99, 2, 3], c = [99, 50, 3]\nbigger = [99, 2, 3, 0, 0]\nfalse true'
    },
    {
      h: '4. Arrays and methods',
      t: 'Arrays work naturally with methods. A method can take an array parameter, static int sum(int[] values), and work on any array you pass, of any length. It can return an array, static int[] squares(int n), to give back many values at once. This is how you write reusable utilities such as max, average, reverse or contains.\n\nRemember that the method receives a reference. If it modifies elements, the caller’s array changes. A method like static void doubleAll(int[] a) { for (int i = 0; i < a.length; i++) a[i] *= 2; } changes the original. If you want to keep the original intact, create and return a new array instead.\n\nVarargs make methods accept any number of arguments. static int sum(int... nums) can be called as sum(1, 2), sum(4, 5, 6, 7) or even sum(). Inside, nums is a normal int array. printf and String.format use varargs, which is why they accept any number of values. A varargs parameter must be the last parameter in the list.\n\nThe example builds a small toolkit of array methods. Each one is short, does one job and works for arrays of any size.',
      code: 'import java.util.Arrays;\n\npublic class ArrayMethods {\n    public static void main(String[] args) {\n        int[] data = {4, 9, 2, 7};\n        System.out.println(sum(data) + " " + max(data) + " " + contains(data, 7));\n        int[] rev = reversed(data);\n        System.out.println(Arrays.toString(rev) + " original " + Arrays.toString(data));\n        doubleAll(data);\n        System.out.println(Arrays.toString(data));\n        System.out.println(total(1, 2) + " " + total(5, 5, 5, 5) + " " + total());\n    }\n\n    static int sum(int[] a) { int s = 0; for (int x : a) s += x; return s; }\n\n    static int max(int[] a) {\n        int m = a[0];\n        for (int x : a) if (x > m) m = x;\n        return m;\n    }\n\n    static boolean contains(int[] a, int target) {\n        for (int x : a) if (x == target) return true;\n        return false;\n    }\n\n    static int[] reversed(int[] a) {\n        int[] r = new int[a.length];\n        for (int i = 0; i < a.length; i++) r[i] = a[a.length - 1 - i];\n        return r;\n    }\n\n    static void doubleAll(int[] a) {\n        for (int i = 0; i < a.length; i++) a[i] *= 2;   // changes the caller\'s array\n    }\n\n    static int total(int... nums) {                     // varargs\n        int s = 0;\n        for (int x : nums) s += x;\n        return s;\n    }\n}',
      out: '22 9 true\n[7, 2, 9, 4] original [4, 9, 2, 7]\n[8, 18, 4, 14]\n3 20 0'
    },
    {
      h: '5. Searching: linear and binary',
      t: 'Linear search checks elements one by one from the start until it finds the target or reaches the end. It works on any array, sorted or not. For n elements it may need up to n comparisons, so searching a million items can take a million steps. Return the index where the target was found, or -1 if it is absent, which is the standard convention in Java.\n\nBinary search is dramatically faster, but only on a sorted array. Look at the middle element. If it is the target, you are done. If the target is smaller, it can only be in the left half; if larger, only in the right half. Throw away the half that cannot contain it and repeat. Each step halves the search space, so a million items need only about 20 steps.\n\nThis is how you search a dictionary or a phone book: you open near the middle and jump left or right, never page by page. Implementing binary search correctly is a classic interview question, because the boundaries are tricky: use low <= high as the condition and compute the middle as low + (high - low) / 2 to avoid integer overflow with very large arrays.\n\nJava provides Arrays.binarySearch(arr, key) for sorted arrays. It returns the index if found, or a negative number if not. You should still be able to write both searches yourself.',
      code: 'public class Search {\n    public static void main(String[] args) {\n        int[] unsorted = {42, 7, 19, 88, 3, 56};\n        System.out.println("linear 88 -> " + linearSearch(unsorted, 88));\n        System.out.println("linear 5  -> " + linearSearch(unsorted, 5));\n        int[] sorted = {3, 7, 19, 42, 56, 88, 91, 105};\n        System.out.println("binary 56 -> " + binarySearch(sorted, 56));\n        System.out.println("binary 50 -> " + binarySearch(sorted, 50));\n    }\n\n    static int linearSearch(int[] a, int target) {\n        for (int i = 0; i < a.length; i++) {\n            if (a[i] == target) return i;\n        }\n        return -1;\n    }\n\n    static int binarySearch(int[] a, int target) {\n        int low = 0, high = a.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (a[mid] == target) {\n                return mid;\n            } else if (a[mid] < target) {\n                low = mid + 1;          // search the right half\n            } else {\n                high = mid - 1;         // search the left half\n            }\n        }\n        return -1;\n    }\n}',
      out: 'linear 88 -> 3\nlinear 5  -> -1\nbinary 56 -> 4\nbinary 50 -> -1'
    },
    {
      h: '6. Sorting algorithms',
      t: 'Sorting puts elements in order, and sorted data makes everything else easier: binary search, finding duplicates, finding the median, merging lists. Three simple algorithms are taught everywhere and asked in interviews. Selection sort repeatedly finds the smallest remaining element and swaps it into the next position. Bubble sort repeatedly walks through the array swapping neighbouring elements that are out of order, so large values “bubble” to the end. Insertion sort takes each element and inserts it into its correct place among the already-sorted elements to its left, the way you sort playing cards in your hand.\n\nAll three use nested loops and take roughly n² steps for n elements. That is fine for a few thousand items but slow for millions. Insertion sort is very fast on arrays that are already nearly sorted. Bubble sort can stop early if a full pass makes no swaps.\n\nSwapping two elements needs a temporary variable: int temp = a[i]; a[i] = a[j]; a[j] = temp;. Without temp, the first assignment overwrites a value you still need.\n\nIn real code, use Arrays.sort(arr). For primitives it uses a highly optimized quicksort variant, and for objects a stable merge-sort-based algorithm, both about n log n steps. You will meet merge sort and quicksort with recursion in Module 13, and sort objects with Comparators in Module 11.',
      code: 'import java.util.Arrays;\n\npublic class Sorting {\n    public static void main(String[] args) {\n        int[] a = {29, 10, 14, 37, 13};\n        selectionSort(a);\n        System.out.println("selection: " + Arrays.toString(a));\n        int[] b = {5, 1, 4, 2, 8};\n        bubbleSort(b);\n        System.out.println("bubble:    " + Arrays.toString(b));\n        int[] c = {12, 11, 13, 5, 6};\n        insertionSort(c);\n        System.out.println("insertion: " + Arrays.toString(c));\n        String[] names = {"Ravi", "asha", "Kiran", "Bala"};\n        Arrays.sort(names);\n        System.out.println("Arrays.sort: " + Arrays.toString(names));\n    }\n\n    static void selectionSort(int[] a) {\n        for (int i = 0; i < a.length - 1; i++) {\n            int min = i;\n            for (int j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;\n            int temp = a[i]; a[i] = a[min]; a[min] = temp;\n        }\n    }\n\n    static void bubbleSort(int[] a) {\n        for (int pass = 0; pass < a.length - 1; pass++) {\n            boolean swapped = false;\n            for (int j = 0; j < a.length - 1 - pass; j++) {\n                if (a[j] > a[j + 1]) {\n                    int temp = a[j]; a[j] = a[j + 1]; a[j + 1] = temp;\n                    swapped = true;\n                }\n            }\n            if (!swapped) break;          // already sorted\n        }\n    }\n\n    static void insertionSort(int[] a) {\n        for (int i = 1; i < a.length; i++) {\n            int key = a[i];\n            int j = i - 1;\n            while (j >= 0 && a[j] > key) {\n                a[j + 1] = a[j];          // shift bigger elements right\n                j--;\n            }\n            a[j + 1] = key;\n        }\n    }\n}',
      out: 'selection: [10, 13, 14, 29, 37]\nbubble:    [1, 2, 4, 5, 8]\ninsertion: [5, 6, 11, 12, 13]\nArrays.sort: [Bala, Kiran, Ravi, asha]'
    },
    {
      h: '7. Two-dimensional arrays',
      t: 'A two-dimensional array is an array of arrays, perfect for tables: marks of students (rows) in subjects (columns), seats in a theatre, a chessboard, pixels of an image. Declare it with two pairs of brackets: int[][] marks = new int[3][4]; creates 3 rows, each with 4 columns. marks[1][2] is the element in row 1, column 2 (both counted from 0).\n\nUse an initializer with nested braces when you know the values: int[][] grid = {{1, 2, 3}, {4, 5, 6}};. grid.length is the number of rows, and grid[r].length is the number of columns in row r. Use these lengths in loops instead of fixed numbers.\n\nTo process every element, use nested loops: the outer loop picks a row, the inner loop walks the columns of that row. Row totals sum inside the inner loop; column totals swap the roles of the loops. Arrays.deepToString(grid) prints a 2D array readably.\n\nBecause a 2D array is an array of arrays, rows can have different lengths. This is called a jagged array, for example a triangle where row r has r + 1 elements. Pascal’s triangle is the classic example.',
      code: 'import java.util.Arrays;\n\npublic class Table {\n    public static void main(String[] args) {\n        String[] students = {"Asha", "Ravi", "Kiran"};\n        int[][] marks = {\n            {78, 85, 92},\n            {64, 70, 58},\n            {88, 91, 95}\n        };\n        for (int r = 0; r < marks.length; r++) {\n            int total = 0;\n            for (int c = 0; c < marks[r].length; c++) total += marks[r][c];\n            System.out.printf("%-6s total %3d%n", students[r], total);\n        }\n        for (int c = 0; c < marks[0].length; c++) {\n            int colSum = 0;\n            for (int r = 0; r < marks.length; r++) colSum += marks[r][c];\n            System.out.print("Subject " + (c + 1) + " avg " + colSum / marks.length + "  ");\n        }\n        System.out.println();\n        int[][] pascal = new int[5][];\n        for (int r = 0; r < pascal.length; r++) {\n            pascal[r] = new int[r + 1];               // jagged rows\n            pascal[r][0] = pascal[r][r] = 1;\n            for (int c = 1; c < r; c++) pascal[r][c] = pascal[r - 1][c - 1] + pascal[r - 1][c];\n        }\n        System.out.println(Arrays.deepToString(pascal));\n    }\n}',
      out: 'Asha   total 255\nRavi   total 192\nKiran  total 274\nSubject 1 avg 76  Subject 2 avg 82  Subject 3 avg 81\n[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]'
    },
    {
      h: '8. The Arrays class and common interview patterns',
      t: 'java.util.Arrays is a toolbox of static methods. Arrays.toString and deepToString print arrays. Arrays.sort sorts the whole array or a range. Arrays.fill(arr, value) sets every element. Arrays.copyOf and copyOfRange copy. Arrays.equals compares contents. Arrays.binarySearch searches a sorted array. Arrays.asList and Arrays.stream (Module 12) connect arrays to collections and streams.\n\nSeveral patterns appear again and again in interviews. Two pointers: start one index at each end and move them toward each other, used for reversing in place, checking palindromes and finding pairs with a given sum in a sorted array. Frequency counting: use an int array of size 26 to count letters (count[ch - \'a\']++), or of size 10 for digits, to find duplicates and anagrams in one pass.\n\nPrefix sums: build an array where prefix[i] is the sum of the first i elements, so the sum of any range is one subtraction. Rotation: rotate an array by k positions with three reversals. Each of these turns an n² brute-force solution into an n solution.\n\nThe example uses two pointers to reverse in place and find a pair with a target sum, and a frequency array to check whether two words are anagrams.',
      code: 'import java.util.Arrays;\n\npublic class Patterns {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3, 4, 5, 6};\n        for (int i = 0, j = a.length - 1; i < j; i++, j--) {      // two pointers\n            int t = a[i]; a[i] = a[j]; a[j] = t;\n        }\n        System.out.println(Arrays.toString(a));\n        int[] sorted = {2, 7, 11, 15, 20};\n        int target = 26, lo = 0, hi = sorted.length - 1;\n        while (lo < hi) {\n            int s = sorted[lo] + sorted[hi];\n            if (s == target) { System.out.println(sorted[lo] + " + " + sorted[hi] + " = " + target); break; }\n            if (s < target) lo++; else hi--;\n        }\n        System.out.println(isAnagram("listen", "silent") + " " + isAnagram("java", "jive"));\n        int[] filled = new int[4];\n        Arrays.fill(filled, 7);\n        System.out.println(Arrays.toString(filled));\n    }\n\n    static boolean isAnagram(String x, String y) {\n        if (x.length() != y.length()) return false;\n        int[] count = new int[26];                              // frequency array\n        for (int i = 0; i < x.length(); i++) {\n            count[x.charAt(i) - \'a\']++;\n            count[y.charAt(i) - \'a\']--;\n        }\n        for (int c : count) if (c != 0) return false;\n        return true;\n    }\n}',
      out: '[6, 5, 4, 3, 2, 1]\n11 + 15 = 26\ntrue false\n[7, 7, 7, 7]'
    }
  ],
  lab: {
    title: 'Hands-on Lab 07: a class marks analyzer',
    steps: [
      ['Create an int array of 10 marks and print it with Arrays.toString.', 'int[] marks = {56, 78, 91, 45, 67, 88, 39, 72, 94, 61};\nSystem.out.println(Arrays.toString(marks));', 'Remember import java.util.Arrays; at the top of the file.'],
      ['Write methods average, highest and countBelow(marks, limit).', 'static double average(int[] a) {\n    int s = 0;\n    for (int x : a) s += x;\n    return (double) s / a.length;\n}', 'Expected average for the sample: 69.1. countBelow(marks, 40) should be 1.'],
      ['Sort a copy and find the median, keeping the original order intact.', 'int[] sorted = Arrays.copyOf(marks, marks.length);\nArrays.sort(sorted);\ndouble median = (sorted[4] + sorted[5]) / 2.0;', 'With 10 values the median is the average of the 5th and 6th sorted values: (67 + 72) / 2 = 69.5.'],
      ['Print a bar chart with one * per 10 marks.', 'for (int m : marks) {\n    System.out.printf("%3d %s%n", m, "*".repeat(m / 10));\n}', 'This turns numbers into a quick visual. Integer division by 10 gives the number of stars.'],
      ['Use binary search on the sorted copy to check whether anyone scored exactly 88.', 'int pos = Arrays.binarySearch(sorted, 88);\nSystem.out.println(pos >= 0 ? "Found at " + pos : "Not found");', 'binarySearch works only on sorted arrays. On the original unsorted array its answer would be meaningless.']
    ]
  },
  examples: [
    {
      title: 'Rotate an array by k positions',
      code: 'import java.util.Arrays;\n\npublic class Rotate {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3, 4, 5, 6, 7};\n        rotateRight(a, 3);\n        System.out.println(Arrays.toString(a));\n    }\n\n    static void rotateRight(int[] a, int k) {\n        k = k % a.length;\n        reverse(a, 0, a.length - 1);\n        reverse(a, 0, k - 1);\n        reverse(a, k, a.length - 1);\n    }\n\n    static void reverse(int[] a, int i, int j) {\n        while (i < j) {\n            int t = a[i]; a[i] = a[j]; a[j] = t;\n            i++; j--;\n        }\n    }\n}',
      out: '[5, 6, 7, 1, 2, 3, 4]',
      explanation: 'Reverse the whole array, then reverse the first k elements and the rest separately. Three in-place reversals rotate the array without any extra array, a well-known interview trick.'
    },
    {
      title: 'Find duplicates and missing numbers',
      code: 'public class Duplicates {\n    public static void main(String[] args) {\n        int[] nums = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5};\n        int[] count = new int[10];\n        for (int x : nums) count[x]++;\n        System.out.print("Duplicates: ");\n        for (int d = 0; d < 10; d++) if (count[d] > 1) System.out.print(d + "(x" + count[d] + ") ");\n        System.out.println();\n        System.out.print("Missing 0-9: ");\n        for (int d = 0; d < 10; d++) if (count[d] == 0) System.out.print(d + " ");\n        System.out.println();\n    }\n}',
      out: 'Duplicates: 1(x2) 3(x2) 5(x3)\nMissing 0-9: 0 7 8',
      explanation: 'A frequency array indexed by the value itself counts everything in one pass. Then one scan reports duplicates (count > 1) and missing values (count == 0).'
    }
  ],
  best: [
    'Use arr.length in loops, never a hard-coded size.',
    'Use for-each to read, indexed for to modify or when you need positions.',
    'Copy with Arrays.copyOf or clone when you need an independent array.',
    'Compare contents with Arrays.equals, and print with Arrays.toString.',
    'Only use binary search on sorted data.',
    'Use Arrays.sort in real code; know the simple sorts for interviews.'
  ],
  mistakes: [
    'Looping with i <= arr.length and getting ArrayIndexOutOfBoundsException.',
    'Thinking int[] b = a; makes a copy.',
    'Printing an array with println(arr) and seeing [I@1b6d3586.',
    'Calling methods on elements of new String[n] before assigning them (they are null).',
    'Starting max at 0 instead of arr[0].',
    'Swapping without a temporary variable and losing a value.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Read n numbers into an array and print them in reverse order.\n2. Count how many elements are even, odd, positive and negative.\n3. Merge two sorted arrays into one sorted array without using Arrays.sort.\n4. Remove duplicates from a sorted array and print the unique values.\n5. Find the second smallest element in one pass.\n6. Add and multiply two 3 × 3 matrices and print the results with printf.'
  },
  mini: {
    title: 'Mini project: cinema seat booking',
    objective: 'Manage a cinema hall with a 2D array of seats.',
    requirements: [
      'A boolean[5][8] array represents seats; true means booked.',
      'Print the hall map with rows A–E, using [ ] for free and [X] for booked seats.',
      'Book seats by row letter and number, rejecting invalid or already-booked seats.',
      'Report occupancy percentage and the first row with at least 3 free seats together.'
    ],
    deliverable: 'CinemaBooking.java with a sample session that books, rejects and reports.'
  },
  takeaways: [
    'Arrays have a fixed size; indexes run from 0 to length - 1.',
    'Array variables hold references: assignment shares, copyOf copies.',
    'Methods can read and modify the arrays they receive.',
    'Linear search works anywhere; binary search needs sorted data and is far faster.',
    'Simple sorts are O(n²); use Arrays.sort in practice. 2D arrays are arrays of arrays.'
  ],
  quickRef: [
    'int[] a = new int[5]; int[] b = {1, 2, 3}; a.length',
    'for (int x : a) { } · for (int i = 0; i < a.length; i++) { }',
    'Arrays.toString · sort · fill · copyOf · equals · binarySearch',
    'int[][] m = new int[rows][cols]; m.length; m[r].length',
    'static int sum(int... nums)'
  ],
  refs: [
    ['Arrays (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html'],
    ['java.util.Arrays API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html'],
    ['Creating and using arrays (dev.java)', 'https://dev.java/learn/language-basics/arrays/'],
    ['Sorting algorithms visualized (VisuAlgo)', 'https://visualgo.net/en/sorting'],
    ['Binary search (Khan Academy)', 'https://www.khanacademy.org/computing/computer-science/algorithms/binary-search/a/binary-search']
  ],
  quiz: [
    ['What is the index of the last element of an array a?', ['a.length', 'a.length - 1', 'a.length + 1', 'a.size()'], 1, 'Indexes start at 0, so the last is length - 1.'],
    ['What does new int[3] contain?', ['Nothing (null)', '[0, 0, 0]', 'Random numbers', 'A compile error'], 1, 'Numeric array elements default to 0.'],
    ['int[] a = {1, 2}; int[] b = a; b[0] = 9; What is a[0]?', ['1', '9', '0', 'Compile error'], 1, 'a and b refer to the same array.'],
    ['Which condition must hold before using binary search?', ['The array has no duplicates', 'The array is sorted', 'The array length is even', 'The array holds Strings'], 1, 'Binary search relies on order to discard half the elements.'],
    ['How many rows does int[][] m = new int[4][6]; have?', ['6', '4', '24', '10'], 1, 'The first size is the number of rows: m.length is 4.']
  ],

  skills: ['Create and traverse arrays', 'Pass arrays to methods', 'Search and sort', 'Work with 2D arrays', 'Apply array interview patterns'],
  prereq: ['Module 05: loops', 'Module 06: methods'],
  analogy: 'An array is like a row of lockers in a school corridor: all the same size, numbered from 0, side by side. You open a locker by its number. Giving a friend the corridor’s location (the reference) does not build new lockers; you both use the same ones.',
  why: 'Arrays are the foundation of every collection and the most common subject of coding interviews. Searching and sorting teach you to think about efficiency, which is what separates code that works on 10 items from code that works on 10 million.',
  workflow: {
    title: 'Solving an array problem',
    nodes: [
      ['shape', 'Understand the data', 'Size, order, range of values', 'Problem statement', 'Constraints', 'Is the array sorted? Can it be empty? Are there negatives or duplicates?'],
      ['brute', 'Brute force first', 'Simplest correct idea', 'Constraints', 'O(n²) solution', 'Often two nested loops. It gives you a correct baseline to test against.'],
      ['pattern', 'Find a pattern', 'Two pointers, counts, prefix sums', 'Brute force', 'Faster idea', 'Look for sorting, frequency arrays, two pointers or binary search to remove a loop.'],
      ['code', 'Code it', 'Methods with clear names', 'Idea', 'Program', 'Put the algorithm in a method that takes the array and returns the answer.'],
      ['edges', 'Edge cases', 'Empty, one element, all equal', 'Program', 'Robust code', 'Test boundaries where off-by-one errors and ArrayIndexOutOfBounds hide.'],
      ['compare', 'Compare', 'Fast vs brute force', 'Both solutions', 'Verified answer', 'Run both on many inputs; they must always agree.']
    ],
    explanation: 'Understand the data, write a simple correct version, look for a pattern that removes work, code it cleanly, test edges and compare with the brute force. This is the standard interview approach.'
  },
  caseStudy: {
    title: 'Searching 10 lakh products',
    problem: 'An e-commerce admin page took several seconds to check whether a product code existed, slowing down bulk uploads.',
    data: '10 lakh product codes stored in an unsorted array and searched with a linear loop for every uploaded row.',
    steps: ['The team measured the search: up to 10 lakh comparisons per lookup.', 'They sorted the codes once with Arrays.sort.', 'They replaced the loop with Arrays.binarySearch: about 20 comparisons per lookup.', 'Later they moved to a HashSet for constant-time lookups (Module 11).'],
    result: 'A 10,000-row upload went from minutes to well under a second.',
    limitations: 'Sorting costs time once, and the array must be re-sorted when codes change; hash-based sets avoid that.'
  },
  exercises: [
    { title: 'Index arithmetic', objective: 'Read array indexes.', problem: 'int[] a = {5, 10, 15, 20, 25}; What is a[a.length / 2] + a[0]?', answer: 20, verify: 'public class Main { public static void main(String[] x) { int[] a = {5, 10, 15, 20, 25}; System.out.println(a[a.length / 2] + a[0]); } }', hints: ['a.length / 2 = 2.'], solution: ['a[2] = 15, a[0] = 5.', '15 + 5 = 20.'], explanation: 'length / 2 gives the middle index of an odd-length array.' },
    { title: 'Reference or copy?', objective: 'Understand references.', problem: 'int[] a = {1, 2, 3}; int[] b = a.clone(); b[0] = 100; What is a[0]?', answer: 1, verify: 'public class Main { public static void main(String[] x) { int[] a = {1, 2, 3}; int[] b = a.clone(); b[0] = 100; System.out.println(a[0]); } }', hints: ['clone creates a new array.'], solution: ['b is an independent copy, so a is unchanged.'], explanation: 'Without clone (b = a), a[0] would become 100.' },
    { title: 'Binary search steps', objective: 'Reason about binary search.', problem: 'About how many comparisons does binary search need, at most, for a sorted array of 1,000 elements?', options: ['10', '100', '500', '1000'], answer: 0, hints: ['Each step halves the range.', '2^10 = 1024.'], solution: ['1000 → 500 → 250 → ... → 1 takes about 10 halvings.'], explanation: 'Binary search needs about log2(n) steps.' },
    { title: 'Bubble sort pass', type: 'Short answer', objective: 'Trace a sort.', problem: 'After one full pass of bubble sort on {4, 3, 2, 1}, what is the array? Answer like [a, b, c, d].', accept: ['[3, 2, 1, 4]'], verify: 'import java.util.Arrays; public class Main { public static void main(String[] x) { int[] a = {4, 3, 2, 1}; for (int j = 0; j < a.length - 1; j++) if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; } System.out.println(Arrays.toString(a)); } }', hints: ['Compare and swap neighbours from left to right.', 'The 4 moves all the way to the end.'], solution: ['Swap 4,3 → [3,4,2,1]; swap 4,2 → [3,2,4,1]; swap 4,1 → [3,2,1,4].'], explanation: 'Each pass moves the largest remaining value to the end.' },
    { title: '2D access', objective: 'Use row and column indexes.', problem: 'int[][] g = {{1, 2, 3}, {4, 5, 6}}; What is g[1][2] * g[0][1]?', answer: 12, verify: 'public class Main { public static void main(String[] x) { int[][] g = {{1, 2, 3}, {4, 5, 6}}; System.out.println(g[1][2] * g[0][1]); } }', hints: ['g[1][2] is row 1, column 2.'], solution: ['g[1][2] = 6, g[0][1] = 2.', '6 × 2 = 12.'], explanation: 'The first index is the row, the second is the column.' }
  ],
  checks: [
    ['What does println(arr) print for an int array?', ['Its elements', 'Something like [I@1b6d3586', 'Its length', 'Nothing'], 1, 'Use Arrays.toString(arr) to see the elements.'],
    ['Which sorting algorithm repeatedly selects the smallest remaining element?', ['Bubble sort', 'Insertion sort', 'Selection sort', 'Binary sort'], 2, 'Selection sort selects the minimum and swaps it into place.'],
    ['In static int f(int... nums), what is nums inside the method?', ['An int', 'An int[] array', 'A List', 'A String'], 1, 'Varargs parameters are arrays inside the method.']
  ],
  cheat: ['a[0] … a[a.length - 1]', 'b = a shares · copyOf copies · Arrays.equals', 'linear O(n) · binary O(log n) on sorted', 'selection · bubble · insertion · Arrays.sort'],
  next: 'Module 08 groups data and behaviour together in classes and objects: fields, constructors, methods, encapsulation and static members.'
};
