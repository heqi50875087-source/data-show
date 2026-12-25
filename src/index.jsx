import React from 'react'
import {Composition,registerRoot} from 'remotion'
import {Film} from './Film'
const Root=()=><Composition id="DataShow" component={Film} width={1920} height={1080} durationInFrames={60} fps={60}
 calculateMetadata={({props})=>({width:props.plan.width,height:props.plan.height,durationInFrames:props.plan.frames,fps:props.plan.fps})}/>
registerRoot(Root)
