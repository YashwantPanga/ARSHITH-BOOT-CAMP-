export default {
  n: 3,
  title: 'Strings, Input and Formatted Output',
  description: 'The String class and immutability, the most useful String methods, comparing Strings correctly, characters and the Character class, StringBuilder for building text, reading keyboard input with Scanner, formatted output with printf and String.format, escape sequences and text blocks.',
  intro: 'Almost every real program works with text: names, email addresses, product descriptions, chat messages, passwords and file contents. In Java, text is handled by the String class, and it is the single most used class in the language. Mastering it pays off immediately in coding rounds, where problems like reversing a word, counting vowels or checking a palindrome appear again and again.\n\nPrograms also need to talk to people. So far your programs have only printed fixed values. In this module they start reading input from the keyboard with the Scanner class, and they print clean, aligned output with printf, which is how bills, reports and tables are formatted in real applications.\n\nOne idea runs through the whole module: a String never changes after it is created. Methods such as toUpperCase() do not modify a String; they return a new one. Once you understand this, many puzzling bugs disappear, and you will also understand why StringBuilder exists.',
  objectives: [
    'Create Strings and use length, charAt, substring, indexOf, replace, trim, split and other common methods.',
    'Explain String immutability and compare Strings correctly with equals and compareTo.',
    'Work with individual characters using char and the Character class.',
    'Build text efficiently with StringBuilder.',
    'Read numbers and text from the keyboard with Scanner and avoid the nextInt/nextLine trap.',
    'Format output with printf and String.format, escape sequences and text blocks.'
  ],
  terms: [
    ['String', 'A class representing an immutable sequence of characters, written in double quotes.'],
    ['Immutable', 'Cannot be changed after creation. String methods return new Strings instead of modifying the original.'],
    ['Index', 'The position of a character in a String, starting from 0. The last index is length() - 1.'],
    ['Method', 'A named action an object can perform, called with a dot: name.length().'],
    ['String pool', 'A special memory area where Java keeps one shared copy of each String literal.'],
    ['StringBuilder', 'A mutable sequence of characters for building or changing text efficiently.'],
    ['Scanner', 'A class in java.util that reads tokens, numbers and lines from input such as the keyboard.'],
    ['Token', 'A piece of input separated by whitespace, such as one word or one number.'],
    ['Format specifier', 'A placeholder such as %d, %.2f or %s in printf that says how to print a value.'],
    ['Escape sequence', 'A backslash code inside a String, such as \\n (new line) or \\" (quote).'],
    ['Text block', 'A multi-line String literal between triple quotes """ ... """ (Java 15+).'],
    ['Unicode', 'The world standard that gives every character, in every language, a number.']
  ],
  diagramTitle: 'A String is an indexed, unchangeable row of characters',
  ascii: '  String s = "CodeLekho";\n\n  index:   0   1   2   3   4   5   6   7   8\n         +---+---+---+---+---+---+---+---+---+\n         | C | o | d | e | L | e | k | h | o |\n         +---+---+---+---+---+---+---+---+---+\n  s.length()        -> 9\n  s.charAt(4)       -> \'L\'\n  s.substring(0, 4) -> "Code"   (start included, end excluded)\n  s.indexOf("Lekho")-> 4\n\n  s.toUpperCase() returns a NEW String "CODELEKHO"; s itself never changes.',
  diagramExplain: 'Characters are numbered from 0. substring(start, end) includes start and stops just before end, so the length of the result is end - start. Every “changing” method creates a new String and leaves the original untouched.',
  sections: [
    {
      h: '1. Strings are objects with methods',
      t: 'A String is an object, an instance of the String class. You usually create one with a literal: String city = "Hyderabad";. Because it is an object, it has methods you call with a dot: city.length() returns 9, city.toUpperCase() returns "HYDERABAD", and city.charAt(0) returns the char \'H\'.\n\nCharacters are numbered from 0, like seats in a row where the first seat is number 0. So the last character is at index length() - 1. Asking for charAt(length()) is one step past the end and throws StringIndexOutOfBoundsException, the String version of the off-by-one mistake that every programmer makes at least once.\n\nThe empty String "" has length 0 and is still a valid String. It is different from null, which means a String variable refers to no object at all. Calling a method on null, such as name.length() when name is null, throws NullPointerException. Always make sure a String variable refers to a real String before using it.\n\nThe example shows the methods you will use most. Read each output line and match it to the method call.',
      code: 'public class StringBasics {\n    public static void main(String[] args) {\n        String city = "Hyderabad";\n        System.out.println(city.length());\n        System.out.println(city.charAt(0));\n        System.out.println(city.charAt(city.length() - 1));\n        System.out.println(city.toUpperCase());\n        System.out.println(city.toLowerCase());\n        System.out.println(city.isEmpty());\n        System.out.println("".length());\n    }\n}',
      out: '9\nH\nd\nHYDERABAD\nhyderabad\nfalse\n0'
    },
    {
      h: '2. Searching, slicing and changing text',
      t: 'substring extracts part of a String. s.substring(start, end) returns the characters from index start up to, but not including, end. s.substring(start) returns everything from start to the end. The rule “start included, end excluded” means the length of the result is always end - start, which makes calculations easy.\n\nindexOf finds where something appears. "banana".indexOf("an") returns 1, the first position; lastIndexOf("an") returns 3; and indexOf("x") returns -1, meaning not found. contains("nan") returns true or false, startsWith and endsWith test the beginning and end, which is handy for checking file types like name.endsWith(".pdf").\n\nreplace swaps every occurrence of one piece of text with another, trim and strip remove spaces at both ends (strip also understands Unicode spaces), and split breaks a String into an array of parts around a separator: "a,b,c".split(",") gives ["a", "b", "c"]. split is how programs read CSV lines and command words. String.join does the reverse, joining parts with a separator.\n\nRemember immutability: s.replace("a", "o") does not change s. If you want to keep the result, assign it: s = s.replace("a", "o");. Forgetting this is one of the most common beginner bugs, and the compiler cannot warn you about it.',
      code: 'public class StringSearch {\n    public static void main(String[] args) {\n        String email = "  asha.rao@codelekho.com  ";\n        email = email.trim();                      // keep the result!\n        int at = email.indexOf("@");\n        String user = email.substring(0, at);\n        String domain = email.substring(at + 1);\n        System.out.println(user + " | " + domain);\n        System.out.println(domain.endsWith(".com"));\n        System.out.println("banana".indexOf("an") + " " + "banana".lastIndexOf("an") + " " + "banana".indexOf("x"));\n        String[] parts = "Java,Python,SQL".split(",");\n        System.out.println(parts.length + " " + parts[1]);\n        System.out.println(String.join(" | ", parts));\n        System.out.println("good food".replace("o", "0"));\n    }\n}',
      out: 'asha.rao | codelekho.com\ntrue\n1 3 -1\n3 Python\nJava | Python | SQL\ng00d f00d'
    },
    {
      h: '3. Comparing Strings: equals, not ==',
      t: 'To check whether two Strings contain the same text, use a.equals(b). To ignore capital letters, use a.equalsIgnoreCase(b). Never use == for this. == compares references: it asks whether both variables point to the very same object in memory, not whether the characters match.\n\nWhy does == sometimes seem to work? Java keeps String literals in a shared area called the String pool. When you write String a = "java"; String b = "java";, both variables point to the same pooled object, so a == b is true. But a String built at run time, for example from user input, new String("java") or "ja" + someVariable, is a different object, so == returns false even though the text is identical. Code that “works in testing” and then fails with real input is the classic result.\n\nFor ordering Strings alphabetically, use compareTo. a.compareTo(b) returns a negative number if a comes before b, zero if they are equal, and a positive number if a comes after b. It compares character codes, so all capital letters come before small letters: "Zebra".compareTo("apple") is negative. compareToIgnoreCase avoids this.\n\nA safe habit when comparing with a fixed value: write "yes".equals(answer) instead of answer.equals("yes"). If answer is null, the first form simply returns false, while the second throws NullPointerException.',
      code: 'public class Compare {\n    public static void main(String[] args) {\n        String a = "java";\n        String b = "java";\n        String c = new String("java");\n        String d = "ja" + "va".toString();\n        System.out.println(a == b);          // same pooled object\n        System.out.println(a == c);          // different objects\n        System.out.println(a == d);\n        System.out.println(a.equals(c) && a.equals(d));\n        System.out.println("JAVA".equalsIgnoreCase(a));\n        System.out.println("apple".compareTo("banana") < 0);\n        System.out.println("Zebra".compareTo("apple") < 0);\n        String answer = null;\n        System.out.println("yes".equals(answer));\n    }\n}',
      out: 'true\nfalse\nfalse\ntrue\ntrue\ntrue\ntrue\nfalse'
    },
    {
      h: '4. Characters and the Character class',
      t: 'A char holds a single character and is written in single quotes: char grade = \'A\';. Under the hood, every char is a number, its Unicode code. \'A\' is 65, \'a\' is 97 and \'0\' is 48. This is why \'A\' + 2 is the int 67, and (char) (\'A\' + 2) is \'C\'. Simple ciphers, grade shifts and counting letters all use this.\n\nThe Character class has static helper methods for testing and converting characters. Character.isLetter(ch), isDigit(ch), isWhitespace(ch), isUpperCase(ch) and isLowerCase(ch) return booleans; Character.toUpperCase(ch) and toLowerCase(ch) convert. Character.getNumericValue(\'7\') returns the int 7, and so does \'7\' - \'0\', a common trick.\n\nTo look at every character of a String, loop over its indexes with charAt, or convert it to an array with toCharArray(). You will learn loops properly in Module 05, but the pattern is short enough to read now: for (char ch : text.toCharArray()) { ... } visits each character in order.\n\nThe example counts vowels, digits and spaces in a sentence, a classic interview warm-up. Notice how each test is a simple method call that reads like English.',
      code: 'public class CharCount {\n    public static void main(String[] args) {\n        String text = "Java 21 is Awesome";\n        int vowels = 0, digits = 0, spaces = 0, upper = 0;\n        for (char ch : text.toCharArray()) {\n            if ("aeiouAEIOU".indexOf(ch) >= 0) vowels++;\n            if (Character.isDigit(ch)) digits++;\n            if (Character.isWhitespace(ch)) spaces++;\n            if (Character.isUpperCase(ch)) upper++;\n        }\n        System.out.println("vowels=" + vowels + " digits=" + digits + " spaces=" + spaces + " upper=" + upper);\n        System.out.println((int) \'A\' + " " + (char) (\'A\' + 2) + " " + (\'7\' - \'0\'));\n    }\n}',
      out: 'vowels=7 digits=2 spaces=3 upper=2\n65 C 7'
    },
    {
      h: '5. StringBuilder for building text',
      t: 'Because Strings are immutable, every + creates a brand-new String and copies all the characters. In a loop that adds 10,000 pieces, that means 10,000 new objects and a lot of copying, which can make a program noticeably slow. StringBuilder solves this: it is a mutable buffer of characters that grows in place.\n\nCreate one with new StringBuilder(), add text with append (which accepts Strings, numbers, chars and booleans), and get the final String with toString(). Other useful methods are insert(index, text), deleteCharAt(index), setCharAt(index, ch), and reverse(), which reverses the characters in place. Each method returns the same builder, so calls can be chained: sb.append("a").append(1).append(\'!\').\n\nA very common use is reversing a String: new StringBuilder(word).reverse().toString(). With this one line, a palindrome check becomes word.equals(new StringBuilder(word).reverse().toString()). Interviewers often ask you to reverse without StringBuilder, too, which you can do with a loop in Module 05.\n\nUse + for a few simple joins, where it is perfectly readable (and the compiler optimizes it). Use StringBuilder whenever you build text inside a loop or modify text many times.',
      code: 'public class Builder {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder();\n        for (int i = 1; i <= 5; i++) {\n            sb.append(i);\n            if (i < 5) sb.append(", ");\n        }\n        System.out.println(sb.toString());\n        sb.insert(0, "[").append("]");\n        System.out.println(sb);\n        String word = "madam";\n        String reversed = new StringBuilder(word).reverse().toString();\n        System.out.println(word + " palindrome? " + word.equals(reversed));\n        System.out.println(new StringBuilder("Java").reverse());\n    }\n}',
      out: '1, 2, 3, 4, 5\n[1, 2, 3, 4, 5]\nmadam palindrome? true\navaJ'
    },
    {
      h: '6. Reading input with Scanner',
      t: 'Scanner, in the java.util package, reads input. To use it, write import java.util.Scanner; at the top of the file, then create one connected to the keyboard: Scanner in = new Scanner(System.in);. System.in is the standard input stream, the keyboard in a terminal.\n\nScanner reads tokens, pieces separated by spaces or new lines. nextInt() reads the next whole number, nextDouble() a decimal, next() a single word, and nextBoolean() true or false. nextLine() is different: it reads everything up to the end of the current line, including spaces, which you need for full names and addresses. hasNextInt() checks whether the next token is a valid int before you read it, which avoids InputMismatchException when a user types letters.\n\nThere is one famous trap. After nextInt(), the Enter key you pressed is still waiting in the input as a line break. If you call nextLine() next, it immediately returns that empty rest of the line. The fix is to call nextLine() once to consume the leftover line break, or to read every line with nextLine() and convert with Integer.parseInt(line.trim()).\n\nA sample run of the program below, where the user types Asha Rao, then 20, then 87.5, prints: Hello, Asha Rao! Next year you will be 21. Your marks out of 10: 8.75. Close the Scanner at the end of main with in.close().',
      code: 'import java.util.Scanner;\n\npublic class Greeting {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("Full name: ");\n        String name = in.nextLine();          // reads spaces too\n        System.out.print("Age: ");\n        int age = in.nextInt();\n        System.out.print("Marks (out of 100): ");\n        double marks = in.nextDouble();\n        in.nextLine();                        // consume the leftover line break\n        System.out.println("Hello, " + name + "! Next year you will be " + (age + 1) + ".");\n        System.out.println("Your marks out of 10: " + marks / 10);\n        in.close();\n    }\n}'
    },
    {
      h: '7. Formatted output with printf',
      t: 'println is fine for quick output, but real reports need control: two decimal places for money, aligned columns for tables, leading zeros for IDs. System.out.printf(format, values...) gives you that control. The format String contains ordinary text plus format specifiers that start with %, and each specifier is replaced by the next value.\n\nThe main specifiers are %d for integers, %f for decimals, %s for Strings (and anything else), %c for a char, %b for a boolean, %n for a new line and %% for a percent sign. Between % and the letter you can add a width and precision: %.2f prints two decimals, %8.2f uses a field 8 characters wide, %-10s left-aligns text in 10 characters, %05d pads with zeros to 5 digits, and %,d adds thousands separators.\n\nprintf does not add a new line automatically, so end the format with %n. String.format uses exactly the same rules but returns the formatted String instead of printing it, which is useful when you want to store or reuse the text. Since Java 15 you can also write "Total: %.2f".formatted(total).\n\nThe example prints a small, aligned bill. Compare it with the println version from Module 02 and you will see why professional programs use printf.',
      code: 'public class Invoice {\n    public static void main(String[] args) {\n        System.out.printf("%-12s %5s %10s%n", "Item", "Qty", "Amount");\n        System.out.printf("%-12s %5d %10.2f%n", "Notebook", 3, 3 * 45.5);\n        System.out.printf("%-12s %5d %10.2f%n", "Pen", 10, 10 * 12.0);\n        double total = 3 * 45.5 + 10 * 12.0;\n        System.out.printf("%-12s %16.2f%n", "Total", total);\n        System.out.printf("Order #%05d, paid %d%% in advance%n", 42, 50);\n        System.out.printf("Population: %,d%n", 1400000000);\n        String line = String.format("%s scored %.1f%%", "Ravi", 91.256);\n        System.out.println(line);\n    }\n}',
      out: 'Item           Qty     Amount\nNotebook         3     136.50\nPen             10     120.00\nTotal                  256.50\nOrder #00042, paid 50% in advance\nPopulation: 1,400,000,000\nRavi scored 91.3%'
    },
    {
      h: '8. Escape sequences and text blocks',
      t: 'Some characters cannot be typed directly inside a String literal. A double quote would end the String, and a new line would break the line of code. Escape sequences start with a backslash to solve this: \\n is a new line, \\t a tab, \\" a double quote, \\\' a single quote and \\\\ a single backslash (you need \\\\ for Windows paths such as "C:\\\\Users").\n\nFor long multi-line text such as an email template, JSON, SQL or an HTML snippet, escapes become hard to read. Java 15 added text blocks: a String literal that starts with """ followed by a new line and ends with """. Everything in between, including new lines and quotes, is kept as written, and the common indentation is removed automatically.\n\nText blocks are ideal for test data and templates. Combine them with formatted() to fill in values: """ Dear %s, your fee of Rs %.2f is due. """.formatted(name, fee). This keeps the layout of the message visible in your code.\n\nThe example shows escapes and a text block side by side. Notice that the quotes inside the text block need no backslashes.',
      code: 'public class Escapes {\n    public static void main(String[] args) {\n        System.out.println("She said \\"Hello\\"");\n        System.out.println("Name:\\tAsha\\nCity:\\tPune");\n        System.out.println("Path: C:\\\\Users\\\\asha");\n        String json = """\n            {\n              "course": "Java",\n              "modules": 15\n            }\n            """;\n        System.out.print(json);\n        String msg = """\n            Dear %s,\n            Your fee of Rs %.2f is due.""".formatted("Ravi", 1499.0);\n        System.out.println(msg);\n    }\n}',
      out: 'She said "Hello"\nName:\tAsha\nCity:\tPune\nPath: C:\\Users\\asha\n{\n  "course": "Java",\n  "modules": 15\n}\nDear Ravi,\nYour fee of Rs 1499.00 is due.'
    }
  ],
  lab: {
    title: 'Hands-on Lab 03: a username and password checker',
    steps: [
      ['Create Signup.java and read a full name and a password with Scanner.', 'import java.util.Scanner;\n\npublic class Signup {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        System.out.print("Full name: ");\n        String name = in.nextLine().trim();\n        System.out.print("Password: ");\n        String password = in.nextLine();\n    }\n}', 'Use nextLine for both, because names contain spaces and passwords may too.'],
      ['Build a username: first name in lower case + the last 2 digits of the current year.', 'String first = name.split(" ")[0].toLowerCase();\nString username = first + 26;\nSystem.out.println("Username: " + username);', 'split(" ") breaks the name into words; [0] is the first word.'],
      ['Check the password rules: at least 8 characters, contains a digit, contains an upper-case letter.', 'boolean longEnough = password.length() >= 8;\nboolean hasDigit = password.matches(".*\\\\d.*");\nboolean hasUpper = !password.equals(password.toLowerCase());\nSystem.out.println(longEnough && hasDigit && hasUpper ? "Strong" : "Weak");', 'matches uses a regular expression: .*\\d.* means “any text containing a digit”. If lower-casing changes the password, it had an upper-case letter.'],
      ['Print a masked version of the password: first character, then stars.', 'String masked = password.charAt(0) + "*".repeat(password.length() - 1);\nSystem.out.println("Saved: " + masked);', 'repeat(n) (Java 11+) repeats a String n times.'],
      ['Try the nextInt trap: read an age with nextInt() before the name and see what happens.', 'int age = in.nextInt();\nString name = in.nextLine();   // returns "" immediately!', 'Add in.nextLine(); after nextInt() to consume the leftover line break, and the bug disappears.']
    ]
  },
  examples: [
    {
      title: 'Word statistics',
      code: 'public class WordStats {\n    public static void main(String[] args) {\n        String sentence = "  Java is simple and Java is powerful  ";\n        String[] words = sentence.trim().split("\\\\s+");\n        System.out.println("Words: " + words.length);\n        String longest = "";\n        int javaCount = 0;\n        for (String w : words) {\n            if (w.length() > longest.length()) longest = w;\n            if (w.equalsIgnoreCase("java")) javaCount++;\n        }\n        System.out.println("Longest: " + longest);\n        System.out.println("\\"Java\\" appears " + javaCount + " times");\n        System.out.println("Title: " + sentence.trim().toUpperCase().replace(" ", "_"));\n    }\n}',
      out: 'Words: 7\nLongest: powerful\n"Java" appears 2 times\nTitle: JAVA_IS_SIMPLE_AND_JAVA_IS_POWERFUL',
      explanation: 'split("\\\\s+") splits on one or more spaces, so extra spaces do not create empty words. The loop keeps the longest word seen so far and counts matches ignoring case.'
    },
    {
      title: 'Caesar cipher with char arithmetic',
      code: 'public class Caesar {\n    public static void main(String[] args) {\n        String message = "Attack at Dawn";\n        int shift = 3;\n        StringBuilder out = new StringBuilder();\n        for (char ch : message.toCharArray()) {\n            if (Character.isUpperCase(ch)) {\n                out.append((char) (\'A\' + (ch - \'A\' + shift) % 26));\n            } else if (Character.isLowerCase(ch)) {\n                out.append((char) (\'a\' + (ch - \'a\' + shift) % 26));\n            } else {\n                out.append(ch);\n            }\n        }\n        System.out.println(out);\n    }\n}',
      out: 'Dwwdfn dw Gdzq',
      explanation: 'ch - \'A\' turns a letter into 0–25, adding the shift and taking % 26 wraps Z back to A, and adding \'A\' turns it back into a letter. Spaces and punctuation are copied unchanged.'
    }
  ],
  best: [
    'Compare text with equals or equalsIgnoreCase, and put the literal first: "yes".equals(input).',
    'Remember immutability: assign the result of replace, trim, toUpperCase and friends.',
    'Use StringBuilder when building text in a loop.',
    'Use nextLine and parse numbers yourself, or consume the leftover line break after nextInt.',
    'Use printf with %.2f for money and %n for new lines.',
    'Use text blocks for multi-line templates, JSON and SQL.'
  ],
  mistakes: [
    'Comparing Strings with ==.',
    'Calling s.toUpperCase(); and expecting s to change.',
    'Using charAt(s.length()) and getting StringIndexOutOfBoundsException.',
    'Reading nextLine right after nextInt and getting an empty String.',
    'Confusing \'A\' (char) with "A" (String).',
    'Forgetting %n in printf, so the next output joins the same line.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Read a word and print it reversed, in upper case, and its length.\n2. Check whether a sentence is a palindrome ignoring spaces and case ("Never odd or even").\n3. Count the vowels and consonants in a String.\n4. Read a full name and print the initials, e.g. "Asha Kiran Rao" → "A.K.R.".\n5. Print a multiplication table for a number read from the keyboard, aligned with printf.\n6. Replace every digit in a String with # (hint: use Character.isDigit and StringBuilder).'
  },
  mini: {
    title: 'Mini project: smart text analyzer',
    objective: 'Read a paragraph from the user and print a neat statistics report.',
    requirements: [
      'Read one line of text with Scanner.nextLine().',
      'Report characters (with and without spaces), words, vowels, digits and upper-case letters.',
      'Print the longest word and the text with the first letter of each word capitalized.',
      'Format the report as an aligned table using printf.'
    ],
    deliverable: 'TextAnalyzer.java with two sample runs in a README.'
  },
  takeaways: [
    'Strings are immutable objects; methods return new Strings.',
    'Indexes start at 0; substring(start, end) excludes end.',
    'Use equals for content, == only for references; compareTo for ordering.',
    'StringBuilder is the right tool for building text in loops.',
    'Scanner reads input; watch the nextInt/nextLine trap. printf formats output.'
  ],
  quickRef: [
    'length() · charAt(i) · substring(a, b) · indexOf(x) · contains(x)',
    'trim() · strip() · toUpperCase() · replace(a, b) · split(",") · String.join("-", parts)',
    'a.equals(b) · equalsIgnoreCase · compareTo',
    'new StringBuilder().append(x).reverse().toString()',
    'printf("%-10s %5d %8.2f%n", s, n, d)'
  ],
  refs: [
    ['Strings (Java Tutorials)', 'https://docs.oracle.com/javase/tutorial/java/data/strings.html'],
    ['java.lang.String API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html'],
    ['java.util.Scanner API', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Scanner.html'],
    ['Formatter syntax (printf)', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html'],
    ['Text blocks guide', 'https://docs.oracle.com/en/java/javase/21/text-blocks/index.html']
  ],
  quiz: [
    ['What does "Programming".substring(3, 7) return?', ['"gram"', '"ogra"', '"gramm"', '"rogr"'], 0, 'Indexes 3, 4, 5 and 6 are g, r, a, m; index 7 is excluded.'],
    ['How should you check whether two Strings have the same text?', ['a == b', 'a.equals(b)', 'a = b', 'a.compareTo(b) == 1'], 1, 'equals compares the characters; == compares references.'],
    ['What does String s = "java"; s.toUpperCase(); System.out.println(s); print?', ['JAVA', 'java', 'Java', 'Nothing'], 1, 'Strings are immutable and the result of toUpperCase was not stored.'],
    ['Which printf specifier prints a double with two decimal places?', ['%d', '%2d', '%.2f', '%s2'], 2, '%.2f formats a floating-point value with two digits after the decimal point.'],
    ['Why is StringBuilder preferred for building a String in a loop?', ['It is immutable', 'It changes its contents in place instead of creating a new String each time', 'It sorts the text', 'It reads from the keyboard'], 1, 'Each + on Strings creates a new object; StringBuilder appends to one buffer.']
  ],

  skills: ['Manipulate text with String methods', 'Compare Strings correctly', 'Build text with StringBuilder', 'Read input with Scanner', 'Format output with printf'],
  prereq: ['Module 02: variables, types and operators'],
  analogy: 'A String is like a printed name plate: to change one letter you must print a new plate, the old one stays as it was. StringBuilder is like a whiteboard: you can write, erase and rewrite on the same board as many times as you like, then take a photo (toString) when it is final.',
  why: 'Text processing appears in every application and in a large share of coding interview problems: palindromes, anagrams, counting characters, parsing input. Getting equals versus == and the Scanner trap right saves hours of debugging.',
  workflow: {
    title: 'Processing text input step by step',
    nodes: [
      ['read', 'Read', 'Get the raw text', 'Keyboard or file', 'A String', 'Use Scanner.nextLine() to read a whole line, including spaces.'],
      ['clean', 'Clean', 'Normalize the text', '"  Asha RAO "', '"asha rao"', 'trim or strip the ends and change case with toLowerCase so comparisons are reliable.'],
      ['split', 'Split', 'Break into parts', '"asha rao"', '["asha", "rao"]', 'split on spaces, commas or another separator to work with each word or field.'],
      ['process', 'Process', 'Search, count, change', 'Words and characters', 'Counts and new values', 'Use indexOf, charAt, Character tests and StringBuilder to compute what you need.'],
      ['compare', 'Compare', 'Check against rules', 'Processed text', 'true / false', 'Use equals, equalsIgnoreCase, startsWith, matches and compareTo.'],
      ['format', 'Format', 'Present the result', 'Values', 'Aligned output', 'Use printf or String.format to show the results neatly.']
    ],
    explanation: 'Read, clean, split, process, compare and format. Almost every text problem, from validating an email to analyzing a review, follows this path.'
  },
  caseStudy: {
    title: 'The login that worked only for the developer',
    problem: 'A college portal let the developer log in, but real students were told their username was wrong.',
    data: 'The code compared the typed username with the stored one using ==.',
    steps: ['In testing, the developer typed the username as a literal in the code, so both values were the same pooled String.', 'Real usernames came from the keyboard and the database, creating new String objects.', '== compared object references and returned false.', 'The team replaced == with equalsIgnoreCase after trimming the input.'],
    result: 'Logins worked for everyone, and the team added a code-review rule: never compare Strings with ==.',
    limitations: 'A real system would also hash passwords and never compare them as plain text.'
  },
  exercises: [
    { title: 'Substring math', type: 'Short answer', objective: 'Use substring indexes.', problem: 'What does "CodeLekho".substring(4, 8) return? Type the text without quotes.', accept: ['Lekh'], verify: 'public class Main { public static void main(String[] a) { System.out.println("CodeLekho".substring(4, 8)); } }', hints: ['Index 4 is L.', 'Index 8 is excluded.'], solution: ['Indexes 4, 5, 6, 7 are L, e, k, h.'], explanation: 'The result length is end - start = 4.' },
    { title: 'indexOf result', objective: 'Find positions.', problem: 'What does "mississippi".indexOf("ss", 3) return? (The second argument is where the search starts.)', answer: 5, verify: 'public class Main { public static void main(String[] a) { System.out.println("mississippi".indexOf("ss", 3)); } }', hints: ['The first "ss" is at index 2, before the start position.', 'Search from index 3 onwards.'], solution: ['m0 i1 s2 s3 i4 s5 s6 ...', 'The next "ss" starts at index 5.'], explanation: 'indexOf(text, from) is useful for finding every occurrence in a loop.' },
    { title: '== versus equals', objective: 'Compare Strings correctly.', problem: 'String a = "hi"; String b = new String("hi"); Which expression is true?', options: ['a == b', 'a.equals(b)', 'Both', 'Neither'], answer: 1, hints: ['new always creates a new object.'], solution: ['a and b are different objects, so == is false.', 'Their characters are the same, so equals is true.'], explanation: 'Always use equals for text.' },
    { title: 'printf output', type: 'Short answer', objective: 'Read format specifiers.', problem: 'What does System.out.printf("[%5.1f]", 3.14159); print?', accept: ['[  3.1]'], verify: 'public class Main { public static void main(String[] a) { System.out.printf("[%5.1f]", 3.14159); } }', hints: ['.1 means one decimal: 3.1.', 'Width 5 pads on the left with spaces.'], solution: ['"3.1" is 3 characters, so two spaces are added in front.'], explanation: 'Width pads to the left by default; use %-5.1f to pad on the right.' },
    { title: 'StringBuilder reverse', type: 'Short answer', objective: 'Use StringBuilder.', problem: 'What does new StringBuilder("level up").reverse() print?', accept: ['pu level'], verify: 'public class Main { public static void main(String[] a) { System.out.println(new StringBuilder("level up").reverse()); } }', hints: ['Reverse every character, including the space.'], solution: ['"level up" backwards is "pu level".'], explanation: 'reverse works on the whole character sequence.' }
  ],
  checks: [
    ['Which method returns the character at position 2?', ['s.get(2)', 's.charAt(2)', 's[2]', 's.substring(2)'], 1, 'Java Strings are not arrays; use charAt.'],
    ['What is the main problem when nextLine() is called right after nextInt()?', ['It throws an exception', 'It returns the empty rest of the previous line', 'It reads two lines', 'It skips the next number'], 1, 'The line break left by nextInt is read as an empty line.'],
    ['What does "a,b,,c".split(",").length return?', ['3', '4', '5', '2'], 1, 'The empty String between the two commas is kept: ["a", "b", "", "c"].']
  ],
  cheat: ['substring(a, b): a included, b excluded', 'equals for text · == for references', 'StringBuilder: append · insert · reverse · toString', 'printf: %d %f %.2f %s %c %b %n %%'],
  next: 'Module 04 teaches your programs to make decisions with if, else if, switch and the conditional operator.'
};
