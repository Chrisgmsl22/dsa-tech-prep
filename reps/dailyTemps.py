class Solution:
    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:
        n = len(temperatures)
        res = [0] * n
        stack = [] # This will serve as our stack

        # [73,74,75,71,69,72,76,73]
        #        i
        # [1]
        # [1, 0, 0, 0, 0, 0, 0, 0]

        for i in range(n):
            
            while stack and temperatures[stack[-1]] < temperatures[i]:
                # While stack has values and my current element is a warmer temp, store compute
                topIdx = stack.pop()
                daysUntilWarmerDay = i - topIdx
                res[topIdx] = daysUntilWarmerDay
            #print(f"stack and res after curent for iteration: ", stack, res)
            
            # Append on all iterations
            stack.append(i) # Indices, not actual values
        
        return res


"""
    NOTES:
    - Input: an array of numbers, does not contain negatives. Numbers are not sorted
    - Ouput: Boolean of the same size as temperatures, which represents the result of checking the order of temperatures based 
    on how much days it takes for the current temp to have a warmer temperature

    Goal is to find the next hotter day for EACH item in the array. If we really did not find a warmer temp
    then we set the value as zero

    This sounds like we need a stack, something we use use to append values and pop values.
    And our rules should be something like:
"""
