// New pages use editorial v3; saved v2 recipes retain their exact renderer.
import {composeDailyNarrative as composeV2,validNarrativeRecipe as validV2,copyNarrativeRecipe as copyV2} from './daily-narrative-v2.mjs';
import {composeEditorialNarrative as composeV3,validEditorialRecipe as validV3,copyEditorialRecipe as copyV3} from './daily-editorial-v3.mjs';
export function validNarrativeRecipe(value){return value?.version===2?validV2(value):validV3(value);}
export function copyNarrativeRecipe(value){return value?.version===2?copyV2(value):copyV3(value);}
export function composeDailyNarrative(input){return input?.recipe?.version===2?composeV2(input):composeV3(input);}
