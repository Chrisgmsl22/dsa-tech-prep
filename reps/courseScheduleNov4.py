class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        adjacencyList: dict[int, list[int]] = {}
        
        # Build adjacency list
        for a, b in prerequisites:
            if a not in adjacencyList:
                adjacencyList[a] = []
            adjacencyList[a].append(b)

        print(adjacencyList)
        # Now, try to find a cycle
        visiting = set()
        visited = set()
        def recurse(node: int) -> None:
            if node in visited:
                return True
            elif node in visiting:
                return False

            visiting.add(node)
            if node in adjacencyList:
                for neighbor in adjacencyList[node]:
                    if recurse(neighbor) == False:
                        return False
            visited.add(node)
 

        for course in range(numCourses):
            if recurse(course) == False:
                return False
        return True


""""    
    NOTES:
    - Input: an integer, representing the numberOfCourses to take. And an array prerequisites, which represent the prerequities needed for us to take those courses.
    - Output: Boolean, which is the result of checking if we can finish all courses.
    One constraint we're given is that we need to finish the RIGHT course before taking the LEFT course.

    So there is a chance we find an infinite cycle when R needs L, but also L needs R.
    In this case we cannot finish it, so we return false.

    This is a graph problem, and we need to build an adjacency list which maps the current elements in our prerequisites array.

    I still need to find a condition to know when we find a cycle.
    The clues I have for now are: num courses represent the total num of courses we must finish
    We also need to check we do not find a cycle.
    Im thinking that a cycle happens when my key is already present in another key's values section?
    [1, 0], [0, 1] would translate to: 0: 1, 1: 0
    zero is a key, but also is a value
    If zero is a key but also any of the current values for my current key contain it as values, then its a cycle?
""" 