export default {
  n: 9,
  title: 'Inheritance, Polymorphism and Interfaces',
  description: 'Reusing code with extends, the is-a relationship, super and constructor chaining, method overriding and @Override, protected access, polymorphism and dynamic dispatch, casting and instanceof pattern matching, the Object class, abstract classes, interfaces with default methods, nested, inner and anonymous classes, and composition versus inheritance.',
  intro: 'Many things in the real world are special versions of more general things. A savings account and a current account are both bank accounts. A car, a bike and a bus are all vehicles. A manager is an employee with extra responsibilities. Inheritance lets one class build on another: the subclass automatically gets the fields and methods of its superclass and adds or changes only what is different.\n\nPolymorphism is the companion idea, and it is the real power of OOP. A variable of a general type, such as Account, can refer to any specific kind of account, and calling a method on it runs the version that belongs to the actual object. A payroll program can loop over all Employee objects and call calculateSalary(), and each manager, intern and contractor computes it in its own way, without a single if-else on the type.\n\nInterfaces take this further: they describe what something can do, without saying what it is. Any class can promise to be Comparable, Runnable or Payable. In this module you will use extends, super, overriding, abstract classes and interfaces, and learn when to prefer composition over inheritance. These are among the most frequently asked topics in Java interviews.',
  objectives: [
    'Create subclasses with extends and explain the is-a relationship.',
    'Use super to call superclass constructors and methods, and understand constructor chaining.',
    'Override methods correctly with @Override and explain dynamic dispatch.',
    'Use polymorphism with superclass references, casting and instanceof pattern matching.',
    'Design abstract classes and interfaces, including default and static interface methods.',
    'Use nested, inner and anonymous classes, and choose composition over inheritance when appropriate.'
  ],
  terms: [
    ['Inheritance', 'A mechanism where a class (subclass) acquires the fields and methods of another class (superclass).'],
    ['Superclass / subclass', 'The general class being extended / the specialized class that extends it.'],
    ['extends', 'Keyword that declares a subclass: class SavingsAccount extends Account.'],
    ['super', 'Refers to the superclass: super(...) calls its constructor, super.method() calls its version of a method.'],
    ['Overriding', 'Giving a subclass its own version of an inherited method with the same signature.'],
    ['Polymorphism', 'One reference type, many object forms: the actual object decides which method runs.'],
    ['Dynamic dispatch', 'Choosing the overridden method to run at run time, based on the object’s real class.'],
    ['Abstract class', 'A class marked abstract that cannot be instantiated and may contain abstract methods.'],
    ['Abstract method', 'A method with no body that subclasses must implement.'],
    ['Interface', 'A type that declares methods a class promises to provide; a class implements it.'],
    ['Anonymous class', 'A class without a name, defined and instantiated in one expression.'],
    ['Composition', 'Building a class from other objects it holds (has-a), instead of inheriting (is-a).']
  ],
  diagramTitle: 'An inheritance hierarchy with polymorphism',
  ascii: '                     Employee  (abstract)\n                 name, baseSalary\n                 abstract double pay()\n                 String info()\n              /          |            \\\n       Manager        Developer        Intern\n   pay(): base +     pay(): base +    pay(): fixed\n   bonus             overtime         stipend\n\n   Employee[] staff = { new Manager(...), new Developer(...), new Intern(...) };\n   for (Employee e : staff)  total += e.pay();   // each object runs ITS OWN pay()\n\n   Interface Payable { double pay(); }  <- any class, even unrelated, can implement it',
  diagramExplain: 'Manager, Developer and Intern inherit name and info() from Employee and each override pay(). A loop over Employee references calls pay() without knowing the real types; Java picks the right version for each object at run time. An interface lets unrelated classes share a capability without sharing a parent.',
  sections: [
    {
      h: '1. Inheritance with extends',
      t: 'Suppose you have a Vehicle class with fields brand and speed and a method describe(). Now you need Car and Bike. Copying the shared code into both would violate DRY and double the maintenance. Instead, write class Car extends Vehicle. Car automatically inherits every non-private field and method of Vehicle, and adds what is special about cars, such as the number of doors.\n\nInheritance models an is-a relationship. A Car is a Vehicle, a SavingsAccount is an Account, a Manager is an Employee. Check this sentence before using extends. If it sounds wrong, such as “an Engine is a Car”, inheritance is the wrong tool; that is a has-a relationship, solved with composition (section 8).\n\nJava supports single inheritance for classes: a class extends exactly one superclass. If you write no extends clause, the class extends Object, the root of every class hierarchy. Hierarchies can be several levels deep (Vehicle → Car → ElectricCar), and every level inherits from all the levels above it.\n\nPrivate members of the superclass are inherited in the sense that the object contains them, but the subclass cannot access them directly. It must use the superclass’s public or protected methods. The protected modifier gives subclasses (and classes in the same package) access, which is useful for fields that subclasses legitimately need.',
      code: 'class Vehicle {\n    protected String brand;\n    protected int maxSpeed;\n\n    Vehicle(String brand, int maxSpeed) {\n        this.brand = brand;\n        this.maxSpeed = maxSpeed;\n    }\n\n    String describe() {\n        return brand + " (top speed " + maxSpeed + " km/h)";\n    }\n}\n\nclass Car extends Vehicle {\n    private final int doors;\n\n    Car(String brand, int maxSpeed, int doors) {\n        super(brand, maxSpeed);           // initialize the Vehicle part first\n        this.doors = doors;\n    }\n\n    int getDoors() { return doors; }\n}\n\npublic class Garage {\n    public static void main(String[] args) {\n        Car car = new Car("Tata Nexon", 180, 4);\n        System.out.println(car.describe());       // inherited method\n        System.out.println("Doors: " + car.getDoors());\n        System.out.println(car instanceof Vehicle);\n    }\n}',
      out: 'Tata Nexon (top speed 180 km/h)\nDoors: 4\ntrue'
    },
    {
      h: '2. super and constructor chaining',
      t: 'Constructors are not inherited. Each class has its own, and a subclass constructor must make sure the superclass part of the object is initialized first. It does this by calling super(arguments) as its very first statement. In the Car example, super(brand, maxSpeed) runs Vehicle’s constructor before Car sets doors.\n\nIf a subclass constructor does not call super(...) explicitly, Java inserts super() with no arguments automatically. That only compiles if the superclass has a no-argument constructor. If Vehicle only has Vehicle(String, int), a Car constructor without an explicit super call gives the error constructor Vehicle in class Vehicle cannot be applied to given types. This is one of the most common inheritance errors.\n\nThe result is constructor chaining: creating an ElectricCar runs Object’s constructor, then Vehicle’s, then Car’s, then ElectricCar’s, from the top of the hierarchy down. Each level initializes its own fields, so by the time the subclass constructor body runs, everything above it is ready.\n\nsuper is also used to call the superclass’s version of a method you have overridden: super.describe(). This lets a subclass extend behaviour instead of replacing it completely, for example describing a car as the vehicle description plus the number of doors.',
      code: 'class A {\n    A() { System.out.println("A constructor"); }\n}\n\nclass B extends A {\n    B() {\n        super();                               // optional here: Java adds it\n        System.out.println("B constructor");\n    }\n}\n\nclass C extends B {\n    C() { System.out.println("C constructor"); }\n}\n\npublic class Chain {\n    public static void main(String[] args) {\n        new C();\n    }\n}',
      out: 'A constructor\nB constructor\nC constructor'
    },
    {
      h: '3. Overriding methods',
      t: 'A subclass can replace an inherited method with its own version by declaring a method with the same name, parameter types and return type (or a subtype of it). This is overriding. A Bike might override describe() to add “two-wheeler”, and an Intern might override pay() to return a fixed stipend instead of salary plus bonus.\n\nAlways put the @Override annotation above an overriding method. It tells the compiler “I intend to override a superclass method”. If you misspell the name or get a parameter type wrong, you would otherwise silently create a new overloaded method that never gets called; with @Override the compiler reports an error immediately. It is cheap insurance that every professional uses.\n\nAn overriding method cannot be less accessible than the original: a public method must stay public. It can call the superclass version with super.method() to reuse it. Methods marked final cannot be overridden at all, and classes marked final, such as String, cannot be extended; this protects behaviour that must never change.\n\nDo not confuse overriding with overloading. Overloading (Module 06) means same name, different parameters, in the same class, chosen at compile time. Overriding means same signature in a subclass, chosen at run time based on the actual object. Interviewers ask about this difference constantly.',
      code: 'class Account {\n    protected double balance;\n    Account(double balance) { this.balance = balance; }\n    double monthlyInterest() { return 0; }\n    String summary() { return getClass().getSimpleName() + " balance " + balance; }\n}\n\nclass Savings extends Account {\n    Savings(double balance) { super(balance); }\n    @Override\n    double monthlyInterest() { return balance * 0.04 / 12; }\n}\n\nclass FixedDeposit extends Account {\n    FixedDeposit(double balance) { super(balance); }\n    @Override\n    double monthlyInterest() { return balance * 0.07 / 12; }\n    @Override\n    String summary() { return super.summary() + " (locked)"; }   // extend, not replace\n}\n\npublic class Interest {\n    public static void main(String[] args) {\n        Account[] accounts = { new Account(10000), new Savings(120000), new FixedDeposit(240000) };\n        for (Account a : accounts) {\n            System.out.printf("%s, interest %.2f%n", a.summary(), a.monthlyInterest());\n        }\n    }\n}',
      out: 'Account balance 10000.0, interest 0.00\nSavings balance 120000.0, interest 400.00\nFixedDeposit balance 240000.0 (locked), interest 1400.00'
    },
    {
      h: '4. Polymorphism and dynamic dispatch',
      t: 'A superclass variable can refer to an object of any subclass: Account a = new Savings(5000); is allowed because a Savings is an Account. This is called upcasting and happens automatically. Through a, you can call only the methods that Account declares, because the compiler only knows the variable’s type.\n\nBut when you call an overridden method, Java looks at the actual object at run time and runs its version. This is dynamic dispatch. In the previous example, the loop variable a had type Account, yet each object used its own monthlyInterest. The loop does not contain a single if or instanceof check; adding a new account type later needs no change to the loop at all.\n\nThis is the heart of polymorphism: write code against the general type, and let each specific type supply its own behaviour. It is how frameworks work. A GUI toolkit calls paint() on every component; a web framework calls handle() on every controller; your classes supply the details.\n\nRemember the split: the variable’s declared type decides which methods you are allowed to call (checked at compile time), and the object’s real class decides which implementation runs (chosen at run time). Fields and static methods are not dispatched dynamically; only overridden instance methods are.',
      code: 'class Shape {\n    double area() { return 0; }\n    String name() { return "shape"; }\n}\n\nclass Circle extends Shape {\n    private final double r;\n    Circle(double r) { this.r = r; }\n    @Override double area() { return Math.PI * r * r; }\n    @Override String name() { return "circle"; }\n}\n\nclass Square extends Shape {\n    private final double side;\n    Square(double side) { this.side = side; }\n    @Override double area() { return side * side; }\n    @Override String name() { return "square"; }\n}\n\npublic class Polymorphism {\n    public static void main(String[] args) {\n        Shape[] shapes = { new Circle(1), new Square(3), new Circle(2.5) };\n        double total = 0;\n        for (Shape s : shapes) {\n            System.out.printf("%-6s area %.2f%n", s.name(), s.area());   // dynamic dispatch\n            total += s.area();\n        }\n        System.out.printf("Total area %.2f%n", total);\n    }\n}',
      out: 'circle area 3.14\nsquare area 9.00\ncircle area 19.63\nTotal area 31.78'
    },
    {
      h: '5. Casting, instanceof and the Object class',
      t: 'Sometimes you hold a general reference but need a subclass-specific method. Converting Shape s back to Circle is called downcasting and must be written explicitly: Circle c = (Circle) s;. If s does not actually refer to a Circle, the cast throws ClassCastException at run time, so check first with instanceof.\n\nModern Java (16+) combines the check and the cast with pattern matching: if (s instanceof Circle c) { use c here }. If the test succeeds, c is already a Circle. This is shorter and safer than the old two-step style. Use it sparingly, though: frequent instanceof checks usually mean a method should be overridden instead.\n\nEvery class ultimately extends java.lang.Object, so every object has its methods. toString() returns a description, equals(Object) compares content, hashCode() supports hash-based collections, and getClass() returns the runtime class, which getClass().getSimpleName() turns into a name like "Savings". You overrode toString and equals in Module 08; now you know where they come from.\n\nBecause every class is an Object, an Object variable can hold anything, including arrays and boxed numbers. Before generics (Module 11), collections stored Objects and required casts everywhere, which caused many ClassCastExceptions. Generics fixed this, so you will rarely declare Object variables in modern code.',
      code: 'class Animal { String sound() { return "..."; } }\nclass Dog extends Animal {\n    @Override String sound() { return "Woof"; }\n    String fetch() { return "fetching the ball"; }\n}\nclass Cat extends Animal { @Override String sound() { return "Meow"; } }\n\npublic class Casting {\n    public static void main(String[] args) {\n        Animal[] pets = { new Dog(), new Cat() };\n        for (Animal a : pets) {\n            System.out.print(a.getClass().getSimpleName() + " says " + a.sound());\n            if (a instanceof Dog d) {                 // pattern matching\n                System.out.print(" and is " + d.fetch());\n            }\n            System.out.println();\n        }\n        Animal a = new Cat();\n        try {\n            Dog d = (Dog) a;                          // wrong downcast\n        } catch (ClassCastException e) {\n            System.out.println("ClassCastException: a Cat is not a Dog");\n        }\n        Object o = "any object fits in an Object variable";\n        System.out.println(o.toString().length());\n    }\n}',
      out: 'Dog says Woof and is fetching the ball\nCat says Meow\nClassCastException: a Cat is not a Dog\n37'
    },
    {
      h: '6. Abstract classes',
      t: 'Some classes exist only to be extended. What is the area of a plain “Shape” or the pay of a plain “Employee”? There is no sensible answer; only specific kinds have one. Mark such a class abstract: abstract class Employee. An abstract class cannot be instantiated with new, but it can have fields, constructors and fully written methods that subclasses share.\n\nAn abstract class can declare abstract methods, which have a signature but no body: abstract double pay();. Every concrete (non-abstract) subclass must override them, or it will not compile. This is how a superclass forces all subclasses to provide a piece of behaviour while it provides the rest. The compiler, not a code reviewer, guarantees nothing is forgotten.\n\nA common pattern is the template method: the abstract class implements an algorithm in a regular method and calls abstract methods for the steps that vary. Employee.payslip() formats the payslip and calls pay(), which each subclass defines. The shared structure is written once; the variations are filled in by subclasses.\n\nUse an abstract class when the subclasses are genuinely related (is-a), share state or code, and need constructors. If you only need to describe a capability that unrelated classes could have, use an interface instead.',
      code: 'abstract class Employee {\n    private final String name;\n    protected final double base;\n\n    Employee(String name, double base) { this.name = name; this.base = base; }\n\n    abstract double pay();                        // every subclass must define it\n\n    String payslip() {                            // template method\n        return String.format("%-8s %-10s Rs %,10.2f", name, getClass().getSimpleName(), pay());\n    }\n}\n\nclass Manager extends Employee {\n    Manager(String n, double base) { super(n, base); }\n    @Override double pay() { return base + base * 0.20; }\n}\n\nclass Developer extends Employee {\n    private final int overtimeHours;\n    Developer(String n, double base, int hours) { super(n, base); overtimeHours = hours; }\n    @Override double pay() { return base + overtimeHours * 500; }\n}\n\nclass Intern extends Employee {\n    Intern(String n) { super(n, 0); }\n    @Override double pay() { return 15000; }\n}\n\npublic class Payroll {\n    public static void main(String[] args) {\n        Employee[] staff = { new Manager("Asha", 90000), new Developer("Ravi", 70000, 10), new Intern("Kiran") };\n        double total = 0;\n        for (Employee e : staff) {\n            System.out.println(e.payslip());\n            total += e.pay();\n        }\n        System.out.printf("Total payroll Rs %,.2f%n", total);\n        // new Employee("X", 1);   // error: Employee is abstract\n    }\n}',
      out: 'Asha     Manager    Rs 108,000.00\nRavi     Developer  Rs  75,000.00\nKiran    Intern     Rs  15,000.00\nTotal payroll Rs 198,000.00'
    },
    {
      h: '7. Interfaces',
      t: 'An interface declares a set of methods that a class promises to provide, without saying how. interface Payable { double amountDue(); } describes anything that can be paid: an invoice, a salary, an electricity bill. A class signs the promise with implements: class Invoice implements Payable, and must then define amountDue(). Code that works with Payable references can handle all of them.\n\nA class can extend only one class but implement many interfaces: class SmartPhone extends Device implements Camera, GPS, Rechargeable. This is how Java gets the benefits of multiple inheritance without its complications. Interfaces describe capabilities (can-do), while superclasses describe identity (is-a).\n\nSince Java 8, interfaces can contain default methods, which have a body and are inherited by implementing classes unless they override them, and static methods, which are helpers called on the interface itself. Default methods let library authors add methods to an interface without breaking every existing class. Fields in interfaces are always public static final constants.\n\nThe Java library is full of interfaces you will use daily: Comparable (objects that can be ordered), Runnable (a task for a thread), List and Map (Module 11), and functional interfaces used with lambdas (Module 12). An interface with a single abstract method can be implemented with a lambda expression, which you will meet soon.',
      code: 'interface Payable {\n    double amountDue();\n\n    default String receipt() {                  // inherited by implementers\n        return String.format("%s: Rs %.2f", getClass().getSimpleName(), amountDue());\n    }\n\n    static double totalOf(Payable... items) {   // helper on the interface\n        double t = 0;\n        for (Payable p : items) t += p.amountDue();\n        return t;\n    }\n}\n\nclass Invoice implements Payable {\n    private final int qty; private final double price;\n    Invoice(int qty, double price) { this.qty = qty; this.price = price; }\n    public double amountDue() { return qty * price * 1.18; }\n}\n\nclass ElectricityBill implements Payable {\n    private final int units;\n    ElectricityBill(int units) { this.units = units; }\n    public double amountDue() { return units <= 100 ? units * 3.0 : 300 + (units - 100) * 5.0; }\n}\n\npublic class Payments {\n    public static void main(String[] args) {\n        Payable[] due = { new Invoice(3, 500), new ElectricityBill(180) };\n        for (Payable p : due) System.out.println(p.receipt());\n        System.out.printf("Total: Rs %.2f%n", Payable.totalOf(due));\n    }\n}',
      out: 'Invoice: Rs 1770.00\nElectricityBill: Rs 700.00\nTotal: Rs 2470.00'
    },
    {
      h: '8. Nested classes, anonymous classes and composition',
      t: 'A class can be declared inside another class. A static nested class is simply a helper class that lives inside its outer class for organization, such as Order.Item; it does not need an outer object. An inner class (non-static) is tied to an instance of the outer class and can use its fields directly; it is useful for objects that only make sense inside another, such as an iterator over a custom list.\n\nAn anonymous class defines and creates an object of an unnamed class in one expression, usually to implement an interface on the spot: Payable p = new Payable() { public double amountDue() { return 99; } };. Before Java 8 this was the standard way to pass behaviour, for example to sort with a custom comparator or handle a button click. Today, lambdas (Module 12) replace most anonymous classes for single-method interfaces.\n\nFinally, inheritance is powerful but easy to overuse. Deep hierarchies are rigid, and a subclass depends on every detail of its superclass. Composition, where a class holds other objects as fields and delegates work to them (has-a), is often more flexible. A Car has an Engine; it is not an Engine. You can swap a PetrolEngine for an ElectricEngine without changing Car’s hierarchy.\n\nThe guideline used across the industry is: favour composition over inheritance. Use inheritance for true is-a relationships with shared behaviour, and interfaces plus composition for everything else.',
      code: 'interface Engine { String start(); }\nclass PetrolEngine implements Engine { public String start() { return "Petrol engine roars"; } }\nclass ElectricEngine implements Engine { public String start() { return "Electric motor hums"; } }\n\nclass Car {\n    private final String model;\n    private final Engine engine;              // composition: Car HAS an Engine\n    Car(String model, Engine engine) { this.model = model; this.engine = engine; }\n    String drive() { return model + ": " + engine.start(); }\n\n    static class Spec {                       // static nested class\n        final int seats;\n        Spec(int seats) { this.seats = seats; }\n    }\n}\n\npublic class Composition {\n    public static void main(String[] args) {\n        System.out.println(new Car("City", new PetrolEngine()).drive());\n        System.out.println(new Car("Nexon EV", new ElectricEngine()).drive());\n        Engine prototype = new Engine() {      // anonymous class\n            public String start() { return "Hydrogen cell whirs"; }\n        };\n        System.out.println(new Car("Concept", prototype).drive());\n        Car.Spec spec = new Car.Spec(5);\n        System.out.println("Seats: " + spec.seats);\n    }\n}',
      out: 'City: Petrol engine roars\nNexon EV: Electric motor hums\nConcept: Hydrogen cell whirs\nSeats: 5'
    }
  ],
  lab: {
    title: 'Hands-on Lab 09: a shapes hierarchy with an interface',
    steps: [
      ['Create an abstract class Shape with a name field, a constructor, and abstract area() and perimeter().', 'abstract class Shape {\n    private final String name;\n    Shape(String name) { this.name = name; }\n    String getName() { return name; }\n    abstract double area();\n    abstract double perimeter();\n}', 'Shape cannot be created with new, but it shares the name logic with every subclass.'],
      ['Write Circle, Rectangle and Triangle subclasses that call super(name) and override both methods.', 'class Circle extends Shape {\n    private final double r;\n    Circle(double r) { super("Circle"); this.r = r; }\n    @Override double area() { return Math.PI * r * r; }\n    @Override double perimeter() { return 2 * Math.PI * r; }\n}', 'For a triangle with sides a, b, c, use Heron’s formula: s = (a + b + c) / 2, area = √(s(s−a)(s−b)(s−c)).'],
      ['Add an interface Scalable with void scale(double factor) and implement it in Circle and Rectangle only.', 'interface Scalable {\n    void scale(double factor);\n}', 'Fields that change on scaling cannot be final. Only some shapes are scalable: a capability, so an interface fits.'],
      ['In main, put all shapes in a Shape[] array and print name, area and perimeter with printf.', 'for (Shape s : shapes) {\n    System.out.printf("%-10s %8.2f %8.2f%n", s.getName(), s.area(), s.perimeter());\n}', 'One loop, no if-else on types: dynamic dispatch picks each formula.'],
      ['Scale every Scalable shape by 2 using instanceof pattern matching, then print again.', 'for (Shape s : shapes) {\n    if (s instanceof Scalable sc) sc.scale(2);\n}', 'Areas of scaled shapes become 4 times larger; the triangle is unchanged because it is not Scalable.']
    ]
  },
  examples: [
    {
      title: 'Overloading versus overriding in one program',
      code: 'class Printer {\n    String print(int x) { return "int " + x; }\n    String print(String s) { return "text " + s; }      // overload\n}\n\nclass ColorPrinter extends Printer {\n    @Override\n    String print(String s) { return "colour text " + s; }  // override\n}\n\npublic class OverVsOver {\n    public static void main(String[] args) {\n        Printer p = new ColorPrinter();\n        System.out.println(p.print(5));        // overload chosen at compile time\n        System.out.println(p.print("hi"));     // override chosen at run time\n    }\n}',
      out: 'int 5\ncolour text hi',
      explanation: 'The compiler chooses between the overloads print(int) and print(String) from the argument type. Then, at run time, the ColorPrinter object’s overriding version of print(String) is used. Overloading is static, overriding is dynamic.'
    },
    {
      title: 'Sorting objects with Comparable',
      code: 'import java.util.Arrays;\n\nclass Student implements Comparable<Student> {\n    final String name; final int marks;\n    Student(String name, int marks) { this.name = name; this.marks = marks; }\n    @Override\n    public int compareTo(Student other) {\n        return Integer.compare(other.marks, this.marks);   // higher marks first\n    }\n    @Override\n    public String toString() { return name + "(" + marks + ")"; }\n}\n\npublic class Ranking {\n    public static void main(String[] args) {\n        Student[] list = { new Student("Asha", 82), new Student("Ravi", 91), new Student("Kiran", 76) };\n        Arrays.sort(list);\n        System.out.println(Arrays.toString(list));\n    }\n}',
      out: '[Ravi(91), Asha(82), Kiran(76)]',
      explanation: 'By implementing the Comparable interface, Student tells Arrays.sort how to order students. compareTo returns negative, zero or positive; Integer.compare avoids subtraction overflow. Module 11 adds Comparators for multiple orderings.'
    }
  ],
  best: [
    'Use extends only for true is-a relationships; check the sentence “X is a Y”.',
    'Always annotate overriding methods with @Override.',
    'Call super(...) explicitly when the superclass has no no-argument constructor.',
    'Program to the general type (superclass or interface) and let polymorphism choose behaviour.',
    'Use abstract classes for shared state and code, interfaces for capabilities.',
    'Favour composition over inheritance; keep hierarchies shallow.'
  ],
  mistakes: [
    'Forgetting super(...) when the parent has only parameterized constructors.',
    'Misspelling an overriding method without @Override, silently creating a new method.',
    'Downcasting without checking instanceof and getting ClassCastException.',
    'Long if-else chains on instanceof instead of overriding a method.',
    'Trying to instantiate an abstract class or interface with new.',
    'Using inheritance for has-a relationships (class Car extends Engine).'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Create Person → Student → GraduateStudent with constructors chained via super and a describe() overridden at each level.\n2. Build an abstract BankAccount with Savings and Current subclasses that override withdraw rules (minimum balance, overdraft limit).\n3. Define an interface Discountable with double discount(); implement it in Book and Electronics with different rules.\n4. Write a Zoo program with an Animal array and dynamic dispatch for sound() and move().\n5. Show with code the difference between overloading and overriding.\n6. Rewrite a Car extends Engine design using composition and two engine implementations.'
  },
  mini: {
    title: 'Mini project: employee management with polymorphism',
    objective: 'Model a company’s staff with an abstract class, subclasses and an interface.',
    requirements: [
      'Abstract Employee (id, name, base) with abstract pay() and a template method payslip().',
      'At least three subclasses with different pay rules, plus an interface Taxable with tax().',
      'A Company class holding an Employee array, with totalPayroll() and highestPaid().',
      'No instanceof checks in payroll calculations; use overriding.'
    ],
    deliverable: 'A Java project with one file per class and a README describing the class diagram.'
  },
  takeaways: [
    'extends creates an is-a relationship; subclasses inherit and specialize.',
    'Constructors chain from the top: super(...) runs first.',
    'Overriding + dynamic dispatch = polymorphism: the object’s real class picks the method.',
    'Abstract classes share code and force subclasses to implement abstract methods.',
    'Interfaces describe capabilities; a class can implement many. Prefer composition over deep inheritance.'
  ],
  quickRef: [
    'class B extends A { B() { super(...); } }',
    '@Override returnType sameName(sameParams) { ... super.m(); }',
    'A ref = new B();  if (ref instanceof B b) { b.only(); }',
    'abstract class S { abstract double area(); }',
    'interface I { void m(); default void d() { } static void s() { } }'
  ],
  refs: [
    ['Inheritance (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html'],
    ['Polymorphism (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html'],
    ['Abstract methods and classes', 'https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html'],
    ['Interfaces (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html'],
    ['Pattern matching for instanceof (dev.java)', 'https://dev.java/learn/pattern-matching/']
  ],
  quiz: [
    ['How many classes can a Java class extend directly?', ['None', 'One', 'Two', 'Any number'], 1, 'Java has single inheritance for classes; interfaces provide multiple types.'],
    ['Account a = new Savings(); a.monthlyInterest(); Which version runs if Savings overrides it?', ['Account’s', 'Savings’s', 'Both', 'Compile error'], 1, 'Dynamic dispatch uses the actual object’s class.'],
    ['What must the first statement of a subclass constructor be when the superclass has only Account(double)?', ['this()', 'super(someDouble)', 'return', 'Nothing'], 1, 'Without it, Java inserts super(), which does not exist here.'],
    ['Which statement about abstract classes is true?', ['They cannot have constructors', 'They cannot be instantiated with new', 'All their methods must be abstract', 'They cannot have fields'], 1, 'Abstract classes can have fields, constructors and concrete methods, but no direct instances.'],
    ['What is the purpose of @Override?', ['Makes a method faster', 'Asks the compiler to check that the method really overrides one', 'Makes a method static', 'Hides a method'], 1, 'It turns a silent mistake into a compile error.']
  ],

  skills: ['Build class hierarchies', 'Override methods and use polymorphism', 'Design abstract classes', 'Implement interfaces', 'Choose composition vs inheritance'],
  prereq: ['Module 08: classes and objects'],
  analogy: 'Think of a phone charger standard such as USB-C (an interface): any phone, laptop or earbuds that has the port can be charged by the same charger, whatever brand made it. Inheritance is family resemblance: a child inherits traits from parents and develops its own. Polymorphism is a TV remote’s power button: the same press switches on whatever brand of TV it is pointed at, each in its own way.',
  why: 'Frameworks such as Spring, Hibernate and Android are designed around interfaces, abstract classes and polymorphism. OOP pillars (encapsulation, inheritance, polymorphism, abstraction), overloading versus overriding, and abstract class versus interface are the most asked Java interview topics.',
  workflow: {
    title: 'Designing a type hierarchy',
    nodes: [
      ['common', 'Spot what is common', 'Shared state and behaviour', 'Several related classes', 'General concept', 'If several classes share fields and methods, a superclass or interface may help.'],
      ['isa', 'Test is-a', 'Inheritance or composition?', 'General concept', 'Relationship', 'Say “X is a Y”. If it is true and stable, use extends; if it is has-a, use composition.'],
      ['abstract', 'Abstract or interface', 'Shared code vs capability', 'Relationship', 'Type to extend', 'Shared fields and constructors → abstract class. Pure capability → interface.'],
      ['override', 'Override behaviour', 'Specialize in subclasses', 'Abstract methods', 'Concrete classes', 'Implement abstract methods and override others with @Override.'],
      ['general', 'Program to the general type', 'Use superclass references', 'Concrete objects', 'Polymorphic code', 'Store and pass objects as the general type so new subclasses need no changes.'],
      ['review', 'Review the design', 'Shallow, focused, flexible', 'Hierarchy', 'Maintainable code', 'Keep hierarchies shallow, avoid instanceof chains, and replace rigid inheritance with composition.']
    ],
    explanation: 'Find what is common, test the is-a relationship, choose an abstract class or interface, override what varies, write code against the general type and review for flexibility.'
  },
  caseStudy: {
    title: 'Adding UPI without touching the checkout',
    problem: 'An online store supported cards and net banking and needed to add UPI quickly before a festival sale.',
    data: 'A PaymentMethod interface with pay(amount) and refund(id); CardPayment and NetBanking implemented it.',
    steps: ['The checkout code only used PaymentMethod references.', 'The team wrote one new class, UpiPayment implements PaymentMethod.', 'They registered it in the list of available methods.', 'The checkout, refund and reporting code worked unchanged through polymorphism.'],
    result: 'UPI went live in days, with no risky changes to the tested checkout flow.',
    limitations: 'Real payment integrations also involve security, gateways and reconciliation; the design principle is the point here.'
  },
  exercises: [
    { title: 'Constructor order', type: 'Short answer', objective: 'Trace constructor chaining.', problem: 'class P { P() { System.out.print("P"); } } class Q extends P { Q() { System.out.print("Q"); } } class R extends Q { R() { System.out.print("R"); } } What does new R(); print?', accept: ['PQR'], verify: 'class P { P() { System.out.print("P"); } } class Q extends P { Q() { System.out.print("Q"); } } class R extends Q { R() { System.out.print("R"); } } public class Main { public static void main(String[] a) { new R(); } }', hints: ['Superclass constructors run first.'], solution: ['R calls super() → Q calls super() → P prints first.', 'Then Q, then R.'], explanation: 'Initialization flows from the top of the hierarchy down.' },
    { title: 'Dynamic dispatch', type: 'Short answer', objective: 'Predict overridden calls.', problem: 'class A { String f() { return "A"; } } class B extends A { String f() { return "B"; } } A x = new B(); What does System.out.println(x.f()); print?', accept: ['B'], verify: 'class A { String f() { return "A"; } } class B extends A { String f() { return "B"; } } public class Main { public static void main(String[] a) { A x = new B(); System.out.println(x.f()); } }', hints: ['Which object is x really?'], solution: ['x refers to a B object.', 'The overriding f() in B runs.'], explanation: 'The reference type only limits which methods can be called.' },
    { title: 'Abstract or interface?', objective: 'Choose the right abstraction.', problem: 'Birds, planes and drones can all fly but share no code or fields. Which is the best way to model “can fly”?', options: ['An abstract class Flyer', 'An interface Flyable', 'Make Plane extend Bird', 'A static method'], answer: 1, hints: ['They are unrelated classes with a common capability.'], solution: ['A capability shared by unrelated classes is an interface.'], explanation: 'Each class can implement Flyable while extending its own natural superclass.' },
    { title: 'Overload or override?', objective: 'Distinguish the two.', problem: 'A subclass declares void show(int x) while the superclass has void show(String s). What is this?', options: ['Overriding', 'Overloading', 'Hiding', 'A compile error'], answer: 1, hints: ['Are the parameter types the same?'], solution: ['Different parameter types mean a new overload, not an override.'], explanation: '@Override on it would cause a compile error, revealing the mistake.' }
  ],
  checks: [
    ['Which class is the root of every Java class hierarchy?', ['Main', 'Object', 'Class', 'System'], 1, 'Every class extends java.lang.Object directly or indirectly.'],
    ['What does if (a instanceof Dog d) do when a refers to a Dog?', ['Throws an exception', 'Tests the type and gives a Dog variable d in one step', 'Creates a new Dog', 'Nothing'], 1, 'Pattern matching combines the type test and the cast.'],
    ['Which can an interface contain since Java 8?', ['Only abstract methods', 'Abstract, default and static methods', 'Constructors', 'Instance fields'], 1, 'Default and static methods have bodies; fields are always constants.']
  ],
  cheat: ['extends (one) · implements (many)', 'super(...) first · @Override always', 'ref type = allowed calls · object = which body runs', 'abstract class: shared code · interface: capability · composition: has-a'],
  next: 'Module 10 makes programs robust with exceptions, try-catch-finally, custom exceptions, try-with-resources, assertions and testing.'
};
