// The three mini projects of the Java Programming course. Learners build any one and submit its GitHub
// repository (with the 15 module quizzes, this unlocks the final assessment). Each starter program runs
// as it is and prints the expected output; the requirements describe what to add.

export const PROJECTS = [
  {
    id: 'jv-proj-1',
    projectNumber: 1,
    title: 'Project 1: Student Result Management System',
    subtitle: 'Modules 06, 08, 10 & 14 – classes, encapsulation, exceptions and CSV storage',
    difficulty: 'Beginner',
    estimatedTime: '3 – 4 Hours',
    pageLength: '1 – 2 Pages',
    description: 'Build a console application that manages students and their marks. Each student has a roll number, a name and marks in five subjects. The program computes totals, percentages and grades, ranks the class, and saves everything to a CSV file so data survives between runs. The starter code models one student and prints a report card; you will grow it into a full menu-driven system.',
    objectives: [
      'Design a Student class with private fields, a validating constructor and behaviour methods',
      'Store students in a collection and look them up by roll number',
      'Compute total, percentage, grade and class rank correctly',
      'Read and write students to a CSV file with robust error handling',
      'Organize code into small, testable methods'
    ],
    requirements: [
      'Menu: add student, view all, search by roll number, update marks, delete, class report, save and exit',
      'Marks must be 0–100; invalid input re-prompts instead of crashing (custom exception or validation)',
      'Data is loaded from students.csv at start-up (created on first run) and saved after every change',
      'Class report: average, topper, grade distribution and students who failed any subject',
      'At least five automated checks (JUnit or a check method) and a README with sample runs'
    ],
    starterCode: 'import java.util.*;\n\npublic class ResultSystem {\n\n    static class Student {\n        private final String roll;\n        private final String name;\n        private final int[] marks;\n\n        Student(String roll, String name, int[] marks) {\n            for (int m : marks) {\n                if (m < 0 || m > 100) throw new IllegalArgumentException("Invalid mark: " + m);\n            }\n            this.roll = roll;\n            this.name = name;\n            this.marks = marks.clone();\n        }\n\n        int total() {\n            int t = 0;\n            for (int m : marks) t += m;\n            return t;\n        }\n\n        double percentage() { return total() * 100.0 / (marks.length * 100); }\n\n        boolean passedAll() {\n            for (int m : marks) if (m < 35) return false;\n            return true;\n        }\n\n        String grade() {\n            if (!passedAll()) return "F";\n            double p = percentage();\n            if (p >= 75) return "A";\n            if (p >= 60) return "B";\n            if (p >= 40) return "C";\n            return "F";\n        }\n\n        String getRoll() { return roll; }\n        String getName() { return name; }\n    }\n\n    public static void main(String[] args) {\n        List<Student> students = new ArrayList<>();\n        students.add(new Student("JV01", "Asha", new int[] {88, 92, 79, 85, 90}));\n        students.add(new Student("JV02", "Ravi", new int[] {65, 58, 72, 61, 70}));\n        students.add(new Student("JV03", "Kiran", new int[] {45, 30, 55, 60, 52}));\n        students.sort(Comparator.comparing(Student::percentage).reversed());\n        System.out.printf("%-5s %-6s %5s %7s %s%n", "Roll", "Name", "Total", "Percent", "Grade");\n        for (Student s : students) {\n            System.out.printf("%-5s %-6s %5d %6.2f%% %s%n", s.getRoll(), s.getName(), s.total(), s.percentage(), s.grade());\n        }\n    }\n}',
    expectedOutput: 'Roll  Name   Total Percent Grade\nJV01  Asha     434  86.80% A\nJV02  Ravi     326  65.20% B\nJV03  Kiran    242  48.40% F'
  },
  {
    id: 'jv-proj-2',
    projectNumber: 2,
    title: 'Project 2: Library Management with Collections and Streams',
    subtitle: 'Modules 09, 11, 12 & 14 – interfaces, maps, streams and file persistence',
    difficulty: 'Intermediate',
    estimatedTime: '4 – 6 Hours',
    pageLength: '2 Pages',
    description: 'Build a library system that tracks books, members and loans. Books are records; loans link a member to a book with an issue date and due date. The system enforces rules (a member can borrow at most three books, a book cannot be issued twice), calculates late fines, and produces reports with streams. The starter code loads a small catalogue, issues books and prints availability by category.',
    objectives: [
      'Model books and members with records and classes, and loans with a Map',
      'Enforce borrowing rules with custom exceptions',
      'Produce reports with streams and Collectors.groupingBy',
      'Compute fines from dates with java.time.LocalDate',
      'Persist books, members and loans to CSV files'
    ],
    requirements: [
      'Commands: add book, add member, issue, return, search by title or author, list overdue, reports',
      'Rules: maximum three active loans per member; no double issue; fine of Rs 5 per day late',
      'Reports with streams: books per category, most borrowed books, members with fines',
      'A LibraryRepository interface with a CSV implementation, so storage can be replaced later',
      'Unit tests for issue, return and fine calculation, and a README with a class diagram'
    ],
    starterCode: 'import java.util.*;\nimport java.util.stream.*;\n\npublic class LibrarySystem {\n\n    record Book(String isbn, String title, String author, String category) {}\n\n    static class BookAlreadyIssuedException extends Exception {\n        BookAlreadyIssuedException(String title) { super(title + " is already issued"); }\n    }\n\n    private final Map<String, Book> catalogue = new LinkedHashMap<>();\n    private final Map<String, String> loans = new HashMap<>();   // isbn -> member\n\n    void addBook(Book b) { catalogue.put(b.isbn(), b); }\n\n    void issue(String isbn, String member) throws BookAlreadyIssuedException {\n        Book b = catalogue.get(isbn);\n        if (b == null) throw new IllegalArgumentException("No book " + isbn);\n        if (loans.containsKey(isbn)) throw new BookAlreadyIssuedException(b.title());\n        loans.put(isbn, member);\n    }\n\n    Map<String, Long> availableByCategory() {\n        return catalogue.values().stream()\n            .filter(b -> !loans.containsKey(b.isbn()))\n            .collect(Collectors.groupingBy(Book::category, TreeMap::new, Collectors.counting()));\n    }\n\n    public static void main(String[] args) {\n        LibrarySystem lib = new LibrarySystem();\n        lib.addBook(new Book("101", "Wings of Fire", "A. P. J. Abdul Kalam", "Biography"));\n        lib.addBook(new Book("102", "Effective Java", "Joshua Bloch", "Programming"));\n        lib.addBook(new Book("103", "Head First Java", "Kathy Sierra", "Programming"));\n        lib.addBook(new Book("104", "The Guide", "R. K. Narayan", "Fiction"));\n        try {\n            lib.issue("102", "asha");\n            lib.issue("104", "ravi");\n            lib.issue("102", "kiran");\n        } catch (BookAlreadyIssuedException e) {\n            System.out.println("Refused: " + e.getMessage());\n        }\n        System.out.println("Available by category: " + lib.availableByCategory());\n        System.out.println("On loan: " + new TreeMap<>(lib.loans));\n    }\n}',
    expectedOutput: 'Refused: Effective Java is already issued\nAvailable by category: {Biography=1, Programming=1}\nOn loan: {102=asha, 104=ravi}'
  },
  {
    id: 'jv-proj-3',
    projectNumber: 3,
    title: 'Project 3: Concurrent Order Processing Engine',
    subtitle: 'Modules 11, 12, 13 & 15 – queues, streams, executors and thread safety',
    difficulty: 'Advanced',
    estimatedTime: '5 – 7 Hours',
    pageLength: '2 – 3 Pages',
    description: 'Build an order-processing engine for an online store. Orders arrive in a queue; a pool of worker threads validates each order, reserves stock safely, computes the bill with GST and discounts, and records results. A reporting step summarizes revenue and rejected orders with streams. The starter code processes a batch of orders with an ExecutorService and a thread-safe inventory.',
    objectives: [
      'Process tasks concurrently with ExecutorService and Callable',
      'Keep shared inventory consistent with ConcurrentHashMap and atomic operations',
      'Use a PriorityQueue to process express orders first',
      'Summarize results with streams and collectors',
      'Measure and compare sequential and parallel performance'
    ],
    requirements: [
      'Order record with id, customer, items (product → quantity) and an express flag',
      'Stock is never oversold, even with 8 threads; rejected orders record a reason',
      'Bill = sum of items + 18% GST, minus 10% for orders above Rs 5,000',
      'Report: revenue, orders per status, top products, average processing time',
      'Stress test with 10,000 generated orders comparing 1 and 8 threads, documented in the README'
    ],
    starterCode: 'import java.util.*;\nimport java.util.concurrent.*;\n\npublic class OrderEngine {\n\n    record Order(int id, String product, int qty) {}\n    record Result(int id, boolean accepted, double amount) {}\n\n    static final Map<String, Integer> PRICE = Map.of("phone", 15000, "earbuds", 2000, "charger", 800);\n    static final ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>(Map.of("phone", 5, "earbuds", 20, "charger", 50));\n\n    static boolean reserve(String product, int qty) {\n        boolean[] ok = {false};\n        stock.computeIfPresent(product, (p, left) -> {\n            if (left >= qty) { ok[0] = true; return left - qty; }\n            return left;\n        });\n        return ok[0];\n    }\n\n    static Result process(Order o) {\n        if (!reserve(o.product(), o.qty())) return new Result(o.id(), false, 0);\n        double amount = PRICE.get(o.product()) * o.qty() * 1.18;\n        if (amount > 5000) amount *= 0.90;\n        return new Result(o.id(), true, Math.round(amount * 100) / 100.0);\n    }\n\n    public static void main(String[] args) throws Exception {\n        List<Order> orders = new ArrayList<>();\n        for (int i = 1; i <= 12; i++) orders.add(new Order(i, "phone", 1));\n        orders.add(new Order(13, "charger", 3));\n        List<Callable<Result>> jobs = new ArrayList<>();\n        for (Order o : orders) jobs.add(() -> process(o));\n        double revenue = 0;\n        int accepted = 0;\n        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {\n            for (Future<Result> f : pool.invokeAll(jobs)) {\n                Result r = f.get();\n                if (r.accepted()) { accepted++; revenue += r.amount(); }\n            }\n        }\n        System.out.println("Accepted " + accepted + " of " + orders.size() + " orders");\n        System.out.printf("Revenue: Rs %.2f%n", revenue);\n        System.out.println("Phones left: " + stock.get("phone") + ", chargers left: " + stock.get("charger"));\n    }\n}',
    expectedOutput: 'Accepted 6 of 13 orders\nRevenue: Rs 82482.00\nPhones left: 0, chargers left: 47'
  }
];

export const FINAL_PROJECT = {
  id: 'jv-final-capstone',
  title: 'Java Capstone: A Complete Application with Tests',
  description: 'Design and build a complete Java application of your choice, such as a banking system, an e-commerce back end, a hostel or hospital management system, or an expense analytics tool. It must use object-oriented design (at least one interface and one inheritance hierarchy), collections and streams, custom exceptions, file or database persistence, and at least one concurrent feature. Package it with Maven, write unit tests, and document the design and how to run it.',
  rubric: [
    'Clear class design with encapsulation, an interface and an inheritance hierarchy, explained with a class diagram',
    'Correct use of collections, generics, lambdas and streams for the main features',
    'Robust error handling with custom exceptions and validated input; no crashes on bad data',
    'Persistence to files (CSV/JSON) or a database through JDBC, with safe resource handling',
    'At least one concurrent feature (executor, background task or parallel processing) that is thread-safe',
    'A Maven project with at least 10 meaningful unit tests and a README with setup steps and screenshots'
  ],
  instructions: 'Submit your GitHub repository URL and a link to a short recorded walkthrough of the running application and its tests.',
  allowedFileTypes: ['.zip', '.pdf', '.md', '.java'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
