
function majorityElement(nums) {
    let candidate = null;
    let count = 0;
    
    // First pass: Find candidate
    for (let num of nums) {
        if (count === 0) {
            candidate = num;
            count = 1;
        } else if (num === candidate) {
            count++;
        } else {
            count--;
        }
    }
    
    // Second pass: Verify candidate (optional per problem constraints)
    // The problem guarantees a majority element exists
    return candidate;
}

// Alternative solution using HashMap
function majorityElementHashMap(nums) {
    const map = new Map();
    const threshold = Math.floor(nums.length / 2);
    
    for (let num of nums) {
        map.set(num, (map.get(num) || 0) + 1);
        if (map.get(num) > threshold) {
            return num;
        }
    }
}

// Test cases
console.log(majorityElement([3, 2, 3]));
console.log(majorityElement([2, 2, 1, 1, 1, 2, 2]));
console.log(majorityElement([1]));    
console.log(majorityElement([1, 1, 1, 2, 2, 2, 2]));     