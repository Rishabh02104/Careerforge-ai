import {newQuickJSWASMModuleFromVariant} from "quickjs-emscripten-core";
import release from "@jitl/quickjs-wasmfile-release-sync";

const runtime = newQuickJSWASMModuleFromVariant(release);
const helpers = `
class ListNode {
  constructor(val=0,next=null){this.val=val; this.next=next}
}
class TreeNode {
  constructor(val=0,left=null,right=null){Object.assign(this,{val,left,right})}
}
function list(values){return values.reduceRight((next,v)=>new ListNode(v,next),null)}
function values(head){
  const out=[];
  while(head!=null){
    if(out.length>100) throw Error("Cyclic or oversized list");
    out.push(head.val);head=head.next;
  }
  return out;
}
function pair(a){return Array.isArray(a)?a.slice().sort((a,b)=>a-b):a}
`;

const cases: Record<number, [string,unknown][]> = {
  0: [["reverseString('hello')","olleh"],["reverseString('careerforge')","egrofreerac"],["reverseString('')",""]],
  1: [["pair(twoSum([2,7,11,15],9))",[0,1]],["pair(twoSum([3,2,4],6))",[1,2]],["pair(twoSum([3,3],6))",[0,1]]],
  2: [["isValid('()')",true],["isValid('()[]{}')",true],["isValid('(]')",false],["isValid('([)]')",false]],
  3: [["values(reverseList(list([1,2,3,4,5])))",[5,4,3,2,1]],["values(reverseList(list([1,2])))",[2,1]],["reverseList(null)",null]],
  4: [["maxSubArray([-2,1,-3,4,-1,2,1,-5,4])",6],["maxSubArray([1])",1],["maxSubArray([-4,-2])",-2]],
  5: [["levelOrder(new TreeNode(3,new TreeNode(9),new TreeNode(20,new TreeNode(15),new TreeNode(7))))",[[3],[9,20],[15,7]]],["levelOrder(null)",[]]],
  6: [["(()=>{const c=new LRUCache(2);c.put(1,1);c.put(2,2);return c.get(1)})()",1],
      ["(()=>{const c=new LRUCache(2);c.put(1,1);c.put(2,2);c.get(1);c.put(3,3);return [c.get(2),c.get(1)]})()",[-1,1]]],
  7: [["climbStairs(2)",2],["climbStairs(3)",3],["climbStairs(6)",13]],
  8: [["values(mergeTwoLists(list([1,2,4]),list([1,3,4])))",[1,1,2,3,4,4]],["mergeTwoLists(null,null)",null]],
  9: [["exist([['A','B','C','E'],['S','F','C','S'],['A','D','E','E']],'ABCCED')",true],["exist([['A','B']],'ABA')",false]],
  10:[["trap([0,1,0,2,1,0,1,3,2,1,2,1])",6],["trap([4,2,0,3,2,5])",9],["trap([1,2,3])",0]],
};

export async function checkCode(id:number,code:string) {
  const engine = await runtime;
  const tests = cases[id];
  const deadline = performance.now()+400;
  for(const [index,[call,expected]] of tests.entries()){
    const result = engine.evalCode(helpers+"\n"+code+"\n;JSON.stringify("+call+")",{
      memoryLimitBytes: 8*1024*1024,
      shouldInterrupt: () => performance.now() > deadline,
    });
    if(result !== JSON.stringify(expected)){
      throw new Error("Test "+(index+1)+": "+call+" expected "+JSON.stringify(expected)+", got "+String(result).slice(0,120));
    }
  }
  return tests.length;
}
