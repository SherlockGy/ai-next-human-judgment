import {etch7} from "../特写/芯片.js"
import {glass7} from "../特写/透镜.js"
import {editor7} from "../特写/胶片.js"
import {toy7} from "../特写/桌面.js"
import {drawings9} from "../特写/图纸.js"
import {screening} from "../特写/试灯台.js"
import {replay9} from "../特写/剪辑台.js"
import '../映演/实物.js'
import {createHouse} from './器材.js'
import {drive} from './齿轮.js'
import {hinge} from './销轴.js'
import {library,engineering} from './工位.js'
import {drop,layers} from './落水.js'
import {fog} from './风洞.js'
import {dictation} from './显字.js'
import {harness} from './输片.js'
import {feedback} from './循环.js'
import {buildTest} from './编译.js'
import {monitor} from './验片.js'
import {files} from './底片.js'
import {door} from './封门.js'
import {director} from './掌机.js'
import {expose} from './出图.js'
import {aperture} from '../映演/光圈.js'
const labs={etch7,glass7,editor7,toy7,drawings9,screening,replay9,aperture,expose,director,door,files,monitor,buildTest,feedback,harness,dictation,layers,fog,drop,library,engineering,hinge,drive},builds={}
let house
window.newStage=(type,...args)=>{
 if(!house)house=createHouse()
 if(!labs[type])throw Error('找不到拍摄场地 '+type)
 const shot=builds[type]??=labs[type](house)
 return shot(...args)
}
