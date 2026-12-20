let hallResult
const hallShot=async o=>(await(hallResult??=makeVirtualStage(can(3840,2160),{w:4480,h:2520})))(o)
const studioLooks=[
 {},{white:1},{wire:1},{eye:[-30,19,77],aim:[1,65,4],lens:2.1},{eye:[14,82,22],aim:[0,82,4],lens:2.9},
 {eye:[-23,12,4.3],aim:[-12,15,5],lens:2,rail:1},{eye:[-37.38,14.44,-3.23],aim:[-10.68,16.48,3.14],lens:2.94,rail:1,white:.99},
 {eye:[-18,15,10],aim:[0,74,2],lens:1.36},{eye:[-22,14,22],aim:[0,73,5],lens:2.57},
 {eye:[-29,65,-46],aim:[0,64,3],lens:2.52},{eye:[-20,85,38],aim:[-4,77,6],lens:4.46},
 {eye:[-53,42,34],aim:[-2,54,1],lens:1.7,roll:-.093},
 {eye:[-26,16.9,4.5],aim:[-14.7,14,5.69],lens:2.61,rail:1},{eye:[-21,33,28],aim:[0,70,1],lens:1.83,swipe:70},
 {eye:[-46,36,126],aim:[-1,47,6],lens:2.61,explode:1}
]
