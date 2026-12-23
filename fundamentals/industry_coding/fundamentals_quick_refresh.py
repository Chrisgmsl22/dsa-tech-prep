# Practicing fundamentals
# Dictionary, is a data structure that allows to store values in a key - val pattern, its access time is constant
options: dict[str, list[str]] = {
    "A": ["Red", "Green"],
    "B": ["Black", "White"],
    "C": ["Yellow", "Blue"]
}

# Basic dict operations: 
options["A"]
options.get("B", []) # ON a get, the second argument is a default val
del options["B"] # Deletes a reference to memory
options.clear() # Removes all items from dict

# Set, structure that allows to store unique values. A set does not hold a fixed position, but its lookup is constant and also its pop operations

newSet = set()
newSet.add(1)
newSet.add(2)

val = newSet.pop() # return whichever
newSet.remove(2)

arr = [1, 2, 3] # Famous methods: append, sort, pop, index


# Class, a class groups state and related methods 
"""
    A class is a reusable template which will later produce many instances of the same kind, it represents an entity or an abstraction
    
    All classes need a constructor, which is a function that gives it an initial shape, it is the function that gets called when we instantiate an object.
    
    Constructor syntax varies depending on the programming language
    
    for python it is __init__(self)
    
    self is a keyword which references to the specific object the method is working on
    
    A class needs to have attributes, which are its inner elements that store something. They tell the class what it can have
    
    A class also can have methods, which are expressions of what the class can do.
"""
class Account:
    def __init__(self, number: int, name: str):
        # self.att = arg is the process of assigning values to the instance of the object, that is why "self" is needed
        self.number = number
        self.name = name
        self.balance = 0 # you can also define an attribute by itself
    def present(self) -> None:
        print(f"Hello, this is {self.name}'s acct")
        
    def deposit(self, amount: int) -> int:
        return self.balance + amount
    


input = [("zoe", 10), ("ana", 10), ("ben", 4)]

input.sort(key= lambda x: x[1], reverse=True)
print(input)

# A lambda is a short function written in a single expression
summ = lambda a, b : a + b
print(summ(1, 2))

# KEY: Given one item, what value should Python use to decide where it goes?

names = ["Sam", "Trey", "Nicholas", "Maximiliano", "Ki"]
names.sort(key= len)
print(names)


# Filtering. For now, let's use Python's built in filter function, which requires to give it 2 things: collectible and a funtion to determine which one s
# to filter out.
grades = [91, 32, 83, 44, 75, 56, 67]
# Passing grades are the ones that are above 60 units
filterFunc = lambda x: x > 60
passingGrades = filter(filterFunc, grades)
print(f"Passing grades are: {list(passingGrades)}")