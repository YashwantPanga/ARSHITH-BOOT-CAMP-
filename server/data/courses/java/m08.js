export default {
  n: 8,
  title: 'Classes and Objects',
  description: 'Object-oriented thinking, classes as blueprints, creating objects with new, fields and instance methods, references and null, constructors and overloading, this, encapsulation with private fields, getters and setters, static versus instance members, toString and equals, garbage collection, and designing a Card, Deck and Hand program.',
  intro: 'Until now your programs have been collections of static methods working on separate variables. That works for small problems, but real software models real things: students, bank accounts, products, orders, cards in a game. Each thing has data (a student has a name and marks) and behaviour (a student can be enrolled, can receive a grade). Object-oriented programming (OOP) keeps the data and the behaviour of each thing together in one unit, called an object.\n\nA class is the blueprint, and objects are the things built from it. One Student class can create thousands of Student objects, each with its own name and marks but sharing the same methods. Java is built around this idea: String, Scanner and ArrayList are all classes, and every value you used that was not a primitive was an object.\n\nIn this module you will design your own classes, create objects, protect their data with encapsulation, initialize them with constructors, and understand how object references behave. You will finish by modelling a deck of playing cards, a classic exercise that shows how several classes work together.',
  objectives: [
    'Explain classes, objects, state and behaviour, and model real things as classes.',
    'Create objects with new, use their fields and methods, and handle null references.',
    'Write constructors, overload them, and use this correctly.',
    'Apply encapsulation with private fields, getters, setters and validation.',
    'Distinguish static and instance members and choose between them.',
    'Override toString and equals, and design programs with several cooperating classes.'
  ],
  terms: [
    ['Class', 'A blueprint that defines the fields (data) and methods (behaviour) of a kind of object.'],
    ['Object', 'An instance of a class, created with new, with its own copy of the instance fields.'],
    ['Field (instance variable)', 'A variable declared in a class that stores part of an object’s state.'],
    ['Instance method', 'A method without static that works on a particular object’s fields.'],
    ['Constructor', 'A special method with the class’s name and no return type that initializes a new object.'],
    ['this', 'A reference to the current object, used to refer to its fields and to call other constructors.'],
    ['Encapsulation', 'Hiding fields behind private and exposing safe public methods to use them.'],
    ['Getter / setter', 'Public methods that read (getX) or change (setX) a private field, often with validation.'],
    ['Static member', 'A field or method that belongs to the class itself, shared by all objects.'],
    ['null', 'A reference that points to no object; using it to call a method throws NullPointerException.'],
    ['Garbage collection', 'The JVM automatically frees objects that no reference can reach any more.'],
    ['toString()', 'A method that returns a text description of an object, used by println and string concatenation.']
  ],
  diagramTitle: 'One class, many objects',
  ascii: '               class Student  (blueprint)\n       +-----------------------------------+\n       | fields:  name, marks              |\n       | methods: grade(), addBonus(int)   |\n       +-----------------------------------+\n            | new Student("Asha", 82)    | new Student("Ravi", 64)\n            v                             v\n   s1 ---> +------------------+   s2 ---> +------------------+\n           | name  = "Asha"   |           | name  = "Ravi"   |\n           | marks = 82       |           | marks = 64       |\n           +------------------+           +------------------+\n   s1.grade() -> "A"                s2.grade() -> "B"\n   Each object has its OWN fields; the methods are shared.',
  diagramExplain: 'The class describes what every Student has and can do. Each new creates a separate object in memory with its own field values. Variables such as s1 and s2 hold references to the objects. Calling s1.grade() runs the shared method using s1’s own data.',
  sections: [
    {
      h: '1. Thinking in objects',
      t: 'Look around any real system and you will find things: in a library app there are books, members and loans; in a food-delivery app there are restaurants, menu items, orders and delivery partners. Each thing has state, the data that describes it right now (an order has items, a total and a status), and behaviour, the actions it can perform or that can be performed on it (an order can be placed, paid, cancelled).\n\nObject-oriented design starts by finding these things, usually the important nouns in the problem description, and deciding their state and behaviour. The nouns become classes, their properties become fields, and the verbs that act on them become methods. For a bank account: the class BankAccount, fields accountNumber, holderName and balance, methods deposit, withdraw and getBalance.\n\nWhy is this better than separate variables and static methods? Because the data and the code that is allowed to change it live together. A balance can only change through deposit and withdraw, which can check the rules. No other part of the program can accidentally set the balance to a negative number. This makes large programs far easier to understand and to keep correct.\n\nJava itself is organized this way. A String object holds its characters and knows how to find its length or convert to upper case. A Scanner holds its input source and knows how to read the next number. You have been using objects since Module 03; now you will build your own.'
    },
    {
      h: '2. Writing a class and creating objects',
      t: 'A class declares fields and methods. Fields are variables declared inside the class but outside any method; every object gets its own copy. Instance methods are declared without static, and they work on the fields of the object they are called on. Each public class goes in its own file, but small helper classes can sit in the same file without public, which is convenient for learning.\n\nYou create an object with new followed by the class name and parentheses: Student s1 = new Student();. new allocates memory for the object, initializes its fields (numbers to 0, references to null, unless the class says otherwise), and returns a reference that you store in a variable. The variable’s type is the class name.\n\nUse the dot operator to reach an object’s fields and methods: s1.name = "Asha"; s1.printCard();. Inside an instance method, fields are used by their plain names; Java knows they belong to the object the method was called on. So when s2.printCard() runs, name means s2’s name.\n\nIn the example, two Student objects are created from one class. They share the code of printCard but each has its own name and marks. In the next sections we will improve this class step by step, because writing fields directly from outside, as done here, is not good practice.',
      code: 'class Student {\n    String name;\n    int marks;\n\n    void printCard() {\n        System.out.println(name + " scored " + marks);\n    }\n\n    boolean hasPassed() {\n        return marks >= 40;\n    }\n}\n\npublic class School {\n    public static void main(String[] args) {\n        Student s1 = new Student();\n        s1.name = "Asha";\n        s1.marks = 82;\n        Student s2 = new Student();\n        s2.name = "Ravi";\n        s2.marks = 35;\n        s1.printCard();\n        s2.printCard();\n        System.out.println(s1.hasPassed() + " " + s2.hasPassed());\n    }\n}',
      out: 'Asha scored 82\nRavi scored 35\ntrue false'
    },
    {
      h: '3. References, sharing and null',
      t: 'Just like arrays, object variables hold references. Student a = new Student(); Student b = a; does not copy the student; it makes a second variable that points to the same object. A change through b is visible through a. Passing an object to a method passes a copy of the reference, so the method can change the object’s fields.\n\nTwo separately created objects are different objects even if their fields are equal. == compares references, so new Student() == new Student() is false. To compare objects by content you override equals, covered in section 8. This is exactly why Strings, which are objects, must be compared with equals.\n\nA reference variable can also hold null, meaning it points to no object. Fields of class types start as null, and you may set a variable to null deliberately. Calling a method or reading a field through null throws NullPointerException, the most common run-time error in Java. Check if (s != null) before using a reference that might be null, or design your code so references are always initialized in constructors.\n\nWhen no variable refers to an object any more, the object becomes unreachable. The JVM’s garbage collector eventually frees its memory automatically. You never delete objects yourself in Java, which removes a whole family of memory bugs found in languages like C and C++.',
      code: 'class Account {\n    String holder;\n    double balance;\n}\n\npublic class Refs {\n    public static void main(String[] args) {\n        Account a = new Account();\n        a.holder = "Asha";\n        Account b = a;              // same object\n        b.balance = 500;\n        System.out.println(a.holder + " has " + a.balance);\n        Account c = new Account();\n        c.holder = "Asha";\n        c.balance = 500;\n        System.out.println((a == b) + " " + (a == c));\n        addInterest(c);\n        System.out.println("c after interest: " + c.balance);\n        Account d = null;\n        System.out.println(d == null ? "d points to no account" : d.holder);\n    }\n\n    static void addInterest(Account acc) {\n        acc.balance = acc.balance * 1.05;   // changes the caller\'s object\n    }\n}',
      out: 'Asha has 500.0\ntrue false\nc after interest: 525.0\nd points to no account'
    },
    {
      h: '4. Constructors and this',
      t: 'Setting every field after creating an object is tedious and error-prone: forget one and the object is half-built. A constructor initializes the object at the moment it is created. It looks like a method with the same name as the class and no return type, not even void: Student(String name, int marks) { ... }. Then new Student("Asha", 82) creates a complete, valid object in one line.\n\nInside a constructor or instance method, this refers to the current object. It is needed when a parameter has the same name as a field, which is the common, readable style: this.name = name; means “set this object’s name field to the parameter name”. Without this, name = name; would just assign the parameter to itself and leave the field unchanged, a classic silent bug.\n\nIf you write no constructor, Java provides a default constructor with no parameters. As soon as you write any constructor, the default one disappears, so new Student() stops compiling unless you also write a no-argument constructor. Constructors can be overloaded like methods, and one constructor can call another with this(...) as its first statement, which avoids repeating initialization code.\n\nA constructor is the right place to enforce rules: reject negative marks or an empty name immediately, so an invalid object can never exist. Module 10 shows how to signal such errors properly with exceptions.',
      code: 'class Product {\n    String name;\n    double price;\n    int stock;\n\n    Product(String name, double price, int stock) {\n        this.name = name;          // this.name is the field, name is the parameter\n        this.price = price;\n        this.stock = stock;\n    }\n\n    Product(String name, double price) {\n        this(name, price, 0);      // call the other constructor\n    }\n\n    String describe() {\n        return name + " @ Rs " + price + " (" + (stock > 0 ? stock + " in stock" : "out of stock") + ")";\n    }\n}\n\npublic class Shop {\n    public static void main(String[] args) {\n        Product p1 = new Product("Notebook", 45.5, 120);\n        Product p2 = new Product("Fountain pen", 350);\n        System.out.println(p1.describe());\n        System.out.println(p2.describe());\n    }\n}',
      out: 'Notebook @ Rs 45.5 (120 in stock)\nFountain pen @ Rs 350.0 (out of stock)'
    },
    {
      h: '5. Encapsulation: private fields, getters and setters',
      t: 'If fields are visible everywhere, any code can put an object into a nonsense state: account.balance = -50000; or student.marks = 250;. Encapsulation prevents this. Mark fields private so that only code inside the class can touch them, and provide public methods that read or change them safely. The class then guarantees its own rules, called invariants, such as “balance is never negative”.\n\nA getter returns a field’s value: public double getBalance() { return balance; }. A setter changes it, with validation: public void setMarks(int marks) { if (marks >= 0 && marks <= 100) this.marks = marks; }. Many fields should have no setter at all; an account number should never change after creation, so it gets only a getter and is often declared final.\n\nEven better than setters are methods that express real actions. A bank account should not have setBalance; it should have deposit(amount) and withdraw(amount), each enforcing its rules (positive amounts, sufficient funds) and perhaps recording a transaction. This keeps the business rules inside the class where they belong.\n\nThe access modifiers are: private (only this class), no modifier, called package-private (classes in the same package), protected (same package and subclasses, Module 09) and public (everyone). A good default is private fields and public methods, opening up only what other classes truly need.',
      code: 'class BankAccount {\n    private final String accountNumber;\n    private final String holder;\n    private double balance;\n\n    BankAccount(String accountNumber, String holder) {\n        this.accountNumber = accountNumber;\n        this.holder = holder;\n    }\n\n    public String getAccountNumber() { return accountNumber; }\n    public double getBalance() { return balance; }\n\n    public void deposit(double amount) {\n        if (amount <= 0) {\n            System.out.println("Deposit must be positive");\n            return;\n        }\n        balance += amount;\n    }\n\n    public boolean withdraw(double amount) {\n        if (amount <= 0 || amount > balance) {\n            System.out.println("Withdrawal of " + amount + " refused");\n            return false;\n        }\n        balance -= amount;\n        return true;\n    }\n}\n\npublic class Bank {\n    public static void main(String[] args) {\n        BankAccount acc = new BankAccount("SB-1001", "Asha");\n        acc.deposit(5000);\n        acc.withdraw(1200);\n        acc.withdraw(10000);\n        acc.deposit(-50);\n        System.out.println(acc.getAccountNumber() + " balance: " + acc.getBalance());\n        // acc.balance = 1_000_000;   // compile error: balance has private access\n    }\n}',
      out: 'Withdrawal of 10000.0 refused\nDeposit must be positive\nSB-1001 balance: 3800.0'
    },
    {
      h: '6. Static versus instance members',
      t: 'Instance fields belong to each object: every BankAccount has its own balance. Static fields belong to the class as a whole, with one shared copy no matter how many objects exist. A counter of how many accounts have been opened, or the next account number to hand out, is naturally static. Constants such as static final double INTEREST_RATE = 0.04; are static too, since every object shares them.\n\nInstance methods work on a particular object and can use both instance and static fields. Static methods belong to the class and have no current object, so there is no this inside them and they cannot use instance fields directly. That is why main, which is static, must create objects before it can call their instance methods. Math.sqrt and Integer.parseInt are static because they need no object state.\n\nCall static members through the class name, BankAccount.getCount(), not through an object. Java allows acc.getCount(), but it misleads readers into thinking the value belongs to that one account.\n\nA useful rule: if a method needs the object’s data, make it an instance method. If it only uses its parameters, such as a conversion or a calculation, it can be static, often in a utility class like Math or Arrays.',
      code: 'class Ticket {\n    private static int nextNumber = 1001;    // shared by all tickets\n    private static int issued = 0;\n    private final int number;                // each ticket has its own\n    private final String passenger;\n\n    Ticket(String passenger) {\n        this.passenger = passenger;\n        this.number = nextNumber++;\n        issued++;\n    }\n\n    String info() { return "Ticket " + number + " for " + passenger; }\n\n    static int getIssued() { return issued; }\n\n    static double fareWithGst(double fare) { return fare * 1.05; }   // needs no object\n}\n\npublic class Booking {\n    public static void main(String[] args) {\n        Ticket t1 = new Ticket("Asha");\n        Ticket t2 = new Ticket("Ravi");\n        Ticket t3 = new Ticket("Kiran");\n        System.out.println(t1.info());\n        System.out.println(t3.info());\n        System.out.println("Issued: " + Ticket.getIssued());\n        System.out.println("Fare: " + Ticket.fareWithGst(1000));\n    }\n}',
      out: 'Ticket 1001 for Asha\nTicket 1003 for Kiran\nIssued: 3\nFare: 1050.0'
    },
    {
      h: '7. Designing with several classes: Card, Deck and Hand',
      t: 'Real programs consist of several classes that cooperate, each with one clear responsibility. A classic design exercise is a card game. A Card knows its suit and rank and how to describe itself. A Deck holds 52 cards, can shuffle them and deal one at a time. A Hand holds the cards a player has received and can compute their total value. No class needs to know the internal details of the others.\n\nNotice how each class protects its own state. Deck keeps its array of cards and a counter of how many have been dealt; it refuses to deal from an empty deck. Hand only receives cards through addCard. The main program reads like a description of the game: create a deck, shuffle, deal two cards to a hand, show the hand.\n\nThis is the essence of OOP design: split the problem into objects with clear responsibilities, give each a small public interface, and keep the details private. When a rule changes, such as aces counting as 1 or 11, you change one method in one class.\n\nTo keep the output predictable, this example shuffles with a fixed random seed. new Random(42) produces the same “random” sequence every run, a technique also used in testing.',
      code: 'import java.util.Random;\n\nclass Card {\n    private final String suit;\n    private final int rank;                  // 1 = Ace, 11-13 = J, Q, K\n    Card(String suit, int rank) { this.suit = suit; this.rank = rank; }\n    int value() { return Math.min(rank, 10); }\n    public String toString() {\n        String r = switch (rank) { case 1 -> "A"; case 11 -> "J"; case 12 -> "Q"; case 13 -> "K"; default -> String.valueOf(rank); };\n        return r + suit;\n    }\n}\n\nclass Deck {\n    private final Card[] cards = new Card[52];\n    private int dealt = 0;\n    Deck() {\n        String[] suits = {"S", "H", "D", "C"};\n        int i = 0;\n        for (String s : suits) for (int r = 1; r <= 13; r++) cards[i++] = new Card(s, r);\n    }\n    void shuffle(Random rnd) {\n        for (int i = cards.length - 1; i > 0; i--) {\n            int j = rnd.nextInt(i + 1);\n            Card t = cards[i]; cards[i] = cards[j]; cards[j] = t;\n        }\n        dealt = 0;\n    }\n    Card deal() {\n        if (dealt == cards.length) throw new IllegalStateException("Deck is empty");\n        return cards[dealt++];\n    }\n    int remaining() { return cards.length - dealt; }\n}\n\nclass Hand {\n    private final Card[] cards = new Card[10];\n    private int count = 0;\n    void addCard(Card c) { cards[count++] = c; }\n    int total() { int t = 0; for (int i = 0; i < count; i++) t += cards[i].value(); return t; }\n    public String toString() {\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < count; i++) sb.append(cards[i]).append(\' \');\n        return sb.toString().trim();\n    }\n}\n\npublic class CardGame {\n    public static void main(String[] args) {\n        Deck deck = new Deck();\n        deck.shuffle(new Random(42));\n        Hand hand = new Hand();\n        hand.addCard(deck.deal());\n        hand.addCard(deck.deal());\n        hand.addCard(deck.deal());\n        System.out.println("Hand: " + hand + " total " + hand.total());\n        System.out.println("Cards left: " + deck.remaining());\n    }\n}',
      out: 'Hand: 3H AC 9D total 13\nCards left: 49'
    },
    {
      h: '8. toString, equals and good class design',
      t: 'Every class automatically has a toString method, inherited from the Object class (Module 09). By default it returns the class name and a hash code, such as Student@6d06d69c, which is useless to humans. Override it to return a meaningful description, and println(student) and "Student: " + student will use it automatically. It is the single most helpful method for debugging.\n\nSimilarly, every class has equals, which by default behaves like ==, comparing references. If two objects with the same data should count as equal, such as two Money objects of Rs 100, override equals to compare the fields. Whenever you override equals you must also override hashCode, so that equal objects have equal hash codes; otherwise they misbehave in HashSet and HashMap (Module 11). IDEs can generate both for you, and records (Module 11) generate them automatically.\n\nGood class design follows a few habits. Keep fields private and make them final when they never change. Validate in constructors so objects are always valid. Give the class one responsibility and a name that is a noun. Provide behaviour methods rather than exposing raw setters. Keep the public interface small.\n\nThe example overrides toString and equals for a Point class and shows the difference between == and equals for objects.',
      code: 'import java.util.Objects;\n\nclass Point {\n    private final int x, y;\n    Point(int x, int y) { this.x = x; this.y = y; }\n\n    double distanceTo(Point other) {\n        int dx = x - other.x, dy = y - other.y;\n        return Math.sqrt(dx * dx + dy * dy);\n    }\n\n    @Override\n    public String toString() { return "(" + x + ", " + y + ")"; }\n\n    @Override\n    public boolean equals(Object o) {\n        if (this == o) return true;\n        if (!(o instanceof Point)) return false;\n        Point p = (Point) o;\n        return x == p.x && y == p.y;\n    }\n\n    @Override\n    public int hashCode() { return Objects.hash(x, y); }\n}\n\npublic class Points {\n    public static void main(String[] args) {\n        Point a = new Point(3, 4);\n        Point b = new Point(3, 4);\n        Point origin = new Point(0, 0);\n        System.out.println("a = " + a);\n        System.out.println((a == b) + " " + a.equals(b));\n        System.out.println("Distance from origin: " + a.distanceTo(origin));\n    }\n}',
      out: 'a = (3, 4)\nfalse true\nDistance from origin: 5.0'
    }
  ],
  lab: {
    title: 'Hands-on Lab 08: a library book system',
    steps: [
      ['Create a Book class with private final isbn, title and author, and a private boolean issued.', 'class Book {\n    private final String isbn, title, author;\n    private boolean issued;\n\n    Book(String isbn, String title, String author) {\n        this.isbn = isbn;\n        this.title = title;\n        this.author = author;\n    }\n}', 'Fields that never change are final. issued starts as false automatically.'],
      ['Add behaviour methods issue() and returnBook() that enforce the rules.', 'boolean issue() {\n    if (issued) return false;\n    issued = true;\n    return true;\n}\n\nvoid returnBook() {\n    issued = false;\n}', 'Returning a boolean lets the caller know whether the action worked.'],
      ['Add getters and a toString that shows the status.', 'public String getTitle() { return title; }\npublic boolean isIssued() { return issued; }\n\n@Override\npublic String toString() {\n    return title + " by " + author + (issued ? " [issued]" : " [available]");\n}', 'Boolean getters are conventionally named isSomething.'],
      ['Create a Library class holding a Book array with addBook and findByTitle methods.', 'class Library {\n    private final Book[] books = new Book[100];\n    private int count = 0;\n\n    void addBook(Book b) { books[count++] = b; }\n\n    Book findByTitle(String title) {\n        for (int i = 0; i < count; i++) {\n            if (books[i].getTitle().equalsIgnoreCase(title)) return books[i];\n        }\n        return null;\n    }\n}', 'findByTitle returns null when nothing matches, so callers must check for null.'],
      ['In main, add three books, issue one twice and print all books.', 'Library lib = new Library();\nlib.addBook(new Book("111", "Wings of Fire", "A. P. J. Abdul Kalam"));\nBook b = lib.findByTitle("wings of fire");\nSystem.out.println(b.issue());   // true\nSystem.out.println(b.issue());   // false: already issued', 'The second issue is refused by the Book itself; no outside code can bypass the rule.']
    ]
  },
  examples: [
    {
      title: 'A Rectangle class with validation',
      code: 'class Rectangle {\n    private final double width, height;\n\n    Rectangle(double width, double height) {\n        if (width <= 0 || height <= 0) throw new IllegalArgumentException("Sides must be positive");\n        this.width = width;\n        this.height = height;\n    }\n\n    double area() { return width * height; }\n    double perimeter() { return 2 * (width + height); }\n    boolean isSquare() { return width == height; }\n\n    @Override\n    public String toString() { return "Rectangle " + width + " x " + height; }\n}\n\npublic class Shapes {\n    public static void main(String[] args) {\n        Rectangle r = new Rectangle(4, 2.5);\n        System.out.println(r + ": area " + r.area() + ", perimeter " + r.perimeter());\n        System.out.println(new Rectangle(3, 3).isSquare());\n        try {\n            new Rectangle(-1, 5);\n        } catch (IllegalArgumentException e) {\n            System.out.println("Error: " + e.getMessage());\n        }\n    }\n}',
      out: 'Rectangle 4.0 x 2.5: area 10.0, perimeter 13.0\ntrue\nError: Sides must be positive',
      explanation: 'The constructor refuses invalid sizes, so every Rectangle that exists is valid. Fields are final, so a rectangle never changes after creation (it is immutable). try-catch, covered in Module 10, lets the program report the error and continue.'
    },
    {
      title: 'An array of objects',
      code: 'class Employee {\n    private final String name;\n    private final double salary;\n    Employee(String name, double salary) { this.name = name; this.salary = salary; }\n    String getName() { return name; }\n    double getSalary() { return salary; }\n}\n\npublic class Payroll {\n    public static void main(String[] args) {\n        Employee[] team = {\n            new Employee("Asha", 65000),\n            new Employee("Ravi", 48000),\n            new Employee("Kiran", 72000)\n        };\n        double total = 0;\n        Employee top = team[0];\n        for (Employee e : team) {\n            total += e.getSalary();\n            if (e.getSalary() > top.getSalary()) top = e;\n        }\n        System.out.printf("Monthly payroll: %.0f%n", total);\n        System.out.println("Highest paid: " + top.getName());\n    }\n}',
      out: 'Monthly payroll: 185000\nHighest paid: Kiran',
      explanation: 'An array can hold objects just like numbers. The loop uses getters to read each employee’s data, combining the accumulator and maximum patterns from Module 05 with objects.'
    }
  ],
  best: [
    'Make fields private; make them final when they never change.',
    'Initialize and validate everything in the constructor.',
    'Use this.field = field in constructors and setters.',
    'Prefer behaviour methods (deposit, withdraw) over plain setters.',
    'Override toString in every class you create; override equals and hashCode together.',
    'Give each class one responsibility and a noun name in PascalCase.'
  ],
  mistakes: [
    'Writing name = name; in a constructor instead of this.name = name;.',
    'Adding a return type (even void) to a constructor, which turns it into a normal method.',
    'Calling an instance method from main without creating an object.',
    'Comparing objects with == when you mean equal content.',
    'Forgetting that adding a constructor removes the default no-argument one.',
    'Making every field public with getters and setters for everything.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write a Circle class with radius, area(), circumference() and toString().\n2. Write a Time class (hours, minutes) with addMinutes(int) that handles overflow past 60 and 24.\n3. Write a Fraction class with add, multiply, toString and a simplify method using gcd.\n4. Write a Student class with a static counter that gives each new student a roll number.\n5. Create an array of 5 Product objects and print the cheapest and the total stock value.\n6. Override equals and hashCode for a Book class so two books with the same ISBN are equal.'
  },
  mini: {
    title: 'Mini project: banking system with multiple accounts',
    objective: 'Model customers and accounts with encapsulated classes.',
    requirements: [
      'Classes Customer (name, phone) and Account (auto-generated number, owner, balance).',
      'deposit, withdraw and transfer(Account to, double amount) with all rules enforced.',
      'A Bank class storing accounts in an array, with findAccount(number).',
      'Every class overrides toString; main runs a scripted session and prints a statement.'
    ],
    deliverable: 'A folder with Customer.java, Account.java, Bank.java and Main.java, plus sample output.'
  },
  takeaways: [
    'A class is a blueprint; objects are instances with their own field values.',
    'Object variables hold references; == compares references; null means no object.',
    'Constructors initialize objects; this refers to the current object.',
    'Encapsulation: private fields + public behaviour methods that enforce rules.',
    'static belongs to the class, instance members to each object. Override toString and equals.'
  ],
  quickRef: [
    'class Student { private String name; Student(String name) { this.name = name; } }',
    'Student s = new Student("Asha"); s.method();',
    'public String getName() { return name; }',
    'static int count; · ClassName.staticMethod()',
    '@Override public String toString() { ... }'
  ],
  refs: [
    ['Classes and objects (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/javaOO/index.html'],
    ['Object-oriented programming concepts', 'https://docs.oracle.com/javase/tutorial/java/concepts/index.html'],
    ['Controlling access to members', 'https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html'],
    ['Classes and objects (dev.java)', 'https://dev.java/learn/classes-objects/'],
    ['java.lang.Object API (toString, equals)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html']
  ],
  quiz: [
    ['What does new Student("Asha", 82) do?', ['Declares a class', 'Creates a Student object and runs its constructor', 'Calls a static method', 'Copies an existing student'], 1, 'new allocates an object and the matching constructor initializes it.'],
    ['Why make fields private?', ['To make the program faster', 'So only the class can change them and enforce its rules', 'Because Java requires it', 'To allow inheritance'], 1, 'Encapsulation protects the object’s state.'],
    ['Inside a constructor, what does this.name refer to?', ['The parameter name', 'The current object’s field name', 'A static variable', 'The class name'], 1, 'this refers to the object being constructed.'],
    ['Which member can be used without creating any object?', ['An instance field', 'An instance method', 'A static method', 'this'], 2, 'Static members belong to the class.'],
    ['What does the default toString of an object return?', ['All field values', 'The class name and a hash code', 'An empty String', 'null'], 1, 'Override toString to get a meaningful description.']
  ],

  skills: ['Design classes and objects', 'Write constructors', 'Apply encapsulation', 'Use static members correctly', 'Override toString and equals'],
  prereq: ['Module 06: methods', 'Module 07: arrays'],
  analogy: 'A class is the architect’s plan for a flat; objects are the actual flats built from it. Every flat has the same layout (fields and methods) but its own furniture and residents (field values). The plan itself lives nowhere; you cannot sleep in a plan, just as you cannot call an instance method without an object.',
  why: 'Java is an object-oriented language, and every framework you will use at work (Spring, Hibernate, Android) is built from classes and objects. Interviewers always ask about encapsulation, constructors and static versus instance, and code reviews judge how well you design classes.',
  workflow: {
    title: 'Designing a class',
    nodes: [
      ['nouns', 'Find the nouns', 'Things in the problem', 'Requirements', 'Candidate classes', 'Underline the important nouns: Book, Member, Loan. Each becomes a possible class.'],
      ['state', 'Choose state', 'Fields and types', 'A class', 'Private fields', 'Decide what each object must remember. Make fields private and final where possible.'],
      ['create', 'Constructors', 'Always valid objects', 'Required data', 'Initialized object', 'Require the essential data in the constructor and validate it.'],
      ['behave', 'Behaviour', 'Methods for real actions', 'Verbs in the problem', 'Public methods', 'Add methods like issue, deposit and withdraw that change state safely.'],
      ['present', 'Present', 'toString, equals, hashCode', 'Object', 'Readable, comparable', 'Override toString for debugging; equals and hashCode when content equality matters.'],
      ['collab', 'Collaborate', 'Classes using classes', 'Several classes', 'Working program', 'Let classes call each other’s public methods only, as Deck, Hand and Card do.']
    ],
    explanation: 'Find the nouns, choose private state, write constructors that guarantee validity, add behaviour methods, implement toString and equals, then connect the classes. This is the core OOP design loop.'
  },
  caseStudy: {
    title: 'The negative balance that should never have happened',
    problem: 'A payment wallet showed some users negative balances, which the business rules did not allow.',
    data: 'The Wallet class had a public balance field, and several screens updated it directly.',
    steps: ['Investigators found three places that subtracted money without checking the balance.', 'The team made balance private and removed direct access.', 'They added debit(amount) that refuses insufficient funds and logs each change.', 'All screens were changed to call debit; the compiler found every old access.'],
    result: 'Negative balances became impossible because the only way to change a balance now checks the rule.',
    limitations: 'Real wallets also need concurrency control (Module 15) and database transactions.'
  },
  exercises: [
    { title: 'Shared reference', objective: 'Trace object references.', problem: 'class Box { int v; } Box a = new Box(); a.v = 5; Box b = a; b.v = 9; What is a.v?', answer: 9, verify: 'class Box { int v; } public class Main { public static void main(String[] x) { Box a = new Box(); a.v = 5; Box b = a; b.v = 9; System.out.println(a.v); } }', hints: ['b = a copies the reference.'], solution: ['a and b point to the same Box.', 'Setting b.v to 9 changes the one object.'], explanation: 'Use new to create a separate object.' },
    { title: 'Static counter', objective: 'Understand static fields.', problem: 'class C { static int n = 0; C() { n++; } } After new C(); new C(); new C(); what is C.n?', answer: 3, verify: 'class C { static int n = 0; C() { n++; } } public class Main { public static void main(String[] x) { new C(); new C(); new C(); System.out.println(C.n); } }', hints: ['There is only one n shared by all objects.'], solution: ['Each constructor call adds 1 to the same n.'], explanation: 'An instance field would give each object its own count of 1.' },
    { title: 'The shadowing bug', type: 'Short answer', objective: 'Spot a constructor bug.', problem: 'class P { String name; P(String name) { name = name; } } What does System.out.println(new P("Asha").name); print?', accept: ['null'], verify: 'class P { String name; P(String name) { name = name; } } public class Main { public static void main(String[] x) { System.out.println(new P("Asha").name); } }', hints: ['Which name is on the left of =?'], solution: ['Both names refer to the parameter.', 'The field is never set, so it stays null.'], explanation: 'Write this.name = name;.' },
    { title: 'Constructor rules', objective: 'Know constructor syntax.', problem: 'Which is a valid constructor for class Car?', options: ['void Car() { }', 'Car() { }', 'public static Car() { }', 'int Car(int x) { return x; }'], answer: 1, hints: ['Constructors have no return type.'], solution: ['Car() { } has the class name and no return type.'], explanation: 'Adding void makes it an ordinary method that new never calls.' }
  ],
  checks: [
    ['What happens when no variable refers to an object any more?', ['A compile error', 'It is eventually removed by the garbage collector', 'It becomes null', 'The program stops'], 1, 'Java frees unreachable objects automatically.'],
    ['Can a static method use an instance field directly?', ['Yes, always', 'No, there is no current object (this) in a static method', 'Only if the field is public', 'Only in main'], 1, 'Static methods need an object reference to reach instance data.'],
    ['If you override equals, what else should you override?', ['toString', 'hashCode', 'finalize', 'clone'], 1, 'Equal objects must have equal hash codes for HashMap and HashSet to work.']
  ],
  cheat: ['class = blueprint · object = instance', 'private fields · public behaviour', 'Constructor: ClassName(params) { this.f = f; }', 'static = shared · instance = per object · toString/equals/hashCode'],
  next: 'Module 09 reuses and extends classes with inheritance, polymorphism, abstract classes and interfaces.'
};
