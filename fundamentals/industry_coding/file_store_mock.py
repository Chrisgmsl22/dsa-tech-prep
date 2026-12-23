# Sunday ICA mock. Open the practice brief and reveal Level 1 to begin.
# Brief: apps/prep-tracker/practice/ica.html#mock
# After the timer: record the highest level you validated and one case to revisit.

"""
    File store: We are building an in-memory file registry. It is a program that remembers that a file named "/a"
    has a size of 20 bytes. We are only going to store sizes in Python, no need to create files on disk or store their contents

"""

"""
    add(name, size) -> bool: add a file; duplicate names return false.
    size(name) -> int | None: return the size, or None if absent.
    delete(name) -> int | None: remove the file and return its former size, or None if absent.
"""

# First, we need to define our entities
class File:
    def __init__(self, name: str, size: int, owner: str = "admin"):
        self.name = name
        self.size = size
        self.owner = owner # if not specified then its admin
    
class User:
    def __init__(self, name: str, quota: int | None) -> None:
        self.name = name
        self.quota = quota
        self.bytesUsed = 0

class FileRegistry:
    def __init__(self) -> None:
        self.registry: dict[str, File] = {}
        # hash map is way faster for lookups
        self.users: dict[str, User] = {"admin": User("admin", None)} # Admin starts with the array
        
    def create_user(self, user_id: str, quota: int) -> bool:
        # Duplicate IDs, including Admin, fail
        # we are assuming all names are unique
        if user_id == "admin": return False
        if user_id in self.users: return False    
        # Create new user
        newUser = User(user_id, quota)
        self.users[user_id] = newUser
        return True
    
    def exists(self, name: str) -> bool:
        return name in self.registry
    # Do not forget to add return types
    def add(self, name: str, size: int, owner: str = "admin") -> bool:
        # Add a file, duplicate names return false
        # fails if the owner does not exist, or its total stored size would exceed quota
        if owner not in self.users: return False
        
        if owner != "admin":
            currUsage = self.users[owner].bytesUsed
            quotaAfterStoring = currUsage + size
            storedQuota = self.users[owner].quota
            if storedQuota is not None and quotaAfterStoring > storedQuota: return False
            # Update quota
            self.users[owner].bytesUsed += size
        
        if self.exists(name): return False
        newFile = File(name, size, owner)
        self.registry[name] = newFile
        
        return True
    
    def usage(self, user_id: str) -> tuple[int, int | None] | None:
        # Return (bytes used, quota) or None for an unknown user
        # Admins quota is always None, meaning unlimited, its used bytes are still counted
        if user_id not in self.users: return None
        currUser = self.users[user_id]
        body = (currUser.bytesUsed, currUser.quota)
        
        return body
    
    def size(self, name: str) -> int | None:
        # Returns the size, None if absent
        if not self.exists(name): return None
        file = self.registry[name]
        
        return file.size

    def delete(self, name: str) -> int | None:
        # Removes a file and return its former size, None if absent
        # Deleting a file releases its owner used space, earlier sie and largest queries keep working
        if not self.exists(name): return None
        prevSize = self.registry[name].size
        fileOwner = self.registry[name].owner
        # release current spaced used
        self.users[fileOwner].bytesUsed -= prevSize
        
        del self.registry[name]
        return prevSize
    
    def largest(self, prefix: str, k: int) -> list[tuple[str, int]]:
        # Select files whose names start with prefix, sort by size descendinding and then full name ascending
        # Return at most k pairs
        # An empty prefix matches every file
        # k at most zero returns and empty list, this method does not modify the store
        if k <= 0: return []
        
        # get all current files
        allFiles: list[tuple[str, int]] = [(name, obj.size) for name, obj in self.registry.items() ]
        print(allFiles)
        if not prefix or prefix == "":
            return allFiles
        
        # By this point we know we already have a valid prefix and a valid integer K
        def filterFunct(t: tuple[str, int]) -> bool:
            name = t[0]
            return name.startswith(prefix)
            
        filteredItems = list(filter(filterFunct , allFiles))
        
        return filteredItems[ : k]
        
    def merge(self, targetId: str, sourceId: str) -> bool:
        # 2 IDs must be distinct, existing, non-admin users 
        # Move source's files to target without renaming them
        # target receives the sum of both users's quotas
        # remove the source from the users registry
        # all existing files, sizes and ordering remain unchanged
        if targetId == sourceId: return False
        if (targetId == "admin" or sourceId == "admin"): return False
        
        # Move sources files to target without renaming them
        for key in self.registry:
            if key == sourceId:
                self.registry[key].owner = targetId
        
        # Target receives the sum of both users quotas
        sourceQuota = self.users[sourceId].quota
        targetQuota = self.users[targetId].quota
        targetUser = self.users[targetId]
        if sourceQuota is not None and targetQuota is not None:
            targetUser.quota = sourceQuota + targetQuota
            
        del self.registry[sourceId]
        return True


# Test scenarios
newRegistry = FileRegistry()

assert newRegistry.add("/a", 20) is True
assert newRegistry.add("/a", 99) is False
assert newRegistry.size("/a") == 20
assert newRegistry.delete("/a") == 20
assert newRegistry.size("/a") is None

# Part 2: filtering
newRegistry.add("/a", 20)
newRegistry.add("/b", 20)
newRegistry.add("/c", 50)

# part 3 owners and quotas
print(newRegistry.largest("", 2))
print(newRegistry.largest("/dir/", 3))

#print(newRegistry.create_user("ana", 10))
#print(newRegistry.add("/x", 10, "ana"))
#print(newRegistry.add("/y", 1, "ana")) # Expect false
#print(newRegistry.usage("ana"))
#print(newRegistry.delete("/x"))
#print(newRegistry.usage("ana"))


# part 4, merge users