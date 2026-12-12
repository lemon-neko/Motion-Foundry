import {frame as margin} from './margin.mjs';
function Margin(){const n=useCurrentFrame();return <div style={{transform:'scale(1.5)',transformOrigin:'top left'}} dangerouslySetInnerHTML={{__html:margin(n/30)}}/>}
import {Composition,Folder,useCurrentFrame} from 'remotion';
import {frame} from './scene.mjs';
const studies=['InnerWeather01','SceneMorph','TimeCollapse','Friction','DualFeedback','EmotionUnfold','KnowledgeCrystallization','LoopToSpiral'];
function Scene({index}:{index:number}){
 const n=useCurrentFrame();
 const svg=frame(([0,0,6,13][index]||0)+n/30,index);
 return <div style={{transform:'scale(1.5)',transformOrigin:'top left'}} dangerouslySetInnerHTML={{__html:svg}}/>;
}
export const Weather=()=> <Folder name="InnerWeather"><Composition id="Margin" component={Margin} width={1080} height={1920} durationInFrames={900} fps={30}/>{studies.map((id,index)=><Composition key={id} id={id} component={Scene} defaultProps={{index}} durationInFrames={index===0?900:index===7?300:180} width={1080} height={1920} fps={30}/>)}</Folder>;
