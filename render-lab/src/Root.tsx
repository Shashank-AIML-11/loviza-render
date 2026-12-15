import {CanvasReel, canvasDuration} from './canvas/CanvasReel';
import {CanvasPost, postDuration} from './canvas/CanvasPost';
import {samplePost} from './canvas/sample';
import {detectBeats} from './canvas/beats';
import {sampleCanvas, sampleCanvasVoiced} from './canvas/sample';
import {Authored} from './authored/entry';
import React from "react";
import { Composition } from "remotion";
import { Board, timings } from "./Board";
import { Reel } from "./Reel";
import { sample } from "./sample";
import type { ReelProps } from "./overlay/types";
import { BoardReel } from "./board/BoardReel";
import { StudioReel } from "./studio/StudioReel";
import { studioDemo } from "./studio/demo";
import { boardSample } from "./board/sample";
import { SceneReel } from "./scene/SceneReel";
import { sceneDemo } from "./scene/demo";
import type { SceneReelProps } from "./scene/types";
import type { BoardProps } from "./board/types";
import { SlideshowReel, slideshowDemo, type SlideshowProps } from "./SlideshowReel";

export const Root: React.FC = () => (
  <>
    <Composition id="Board" component={Board} durationInFrames={Math.ceil(timings.total * 30)} fps={30} width={1080} height={1920} />
    <Composition
      id="Reel"
      component={Reel}
      durationInFrames={Math.ceil(sample.durationSec * sample.fps)}
      fps={sample.fps}
      width={sample.width}
      height={sample.height}
      defaultProps={sample}
      calculateMetadata={({ props }: { props: ReelProps }) => ({
        durationInFrames: Math.ceil(props.durationSec * props.fps),
        fps: props.fps,
        width: props.width,
        height: props.height,
      })}
    />
    <Composition
      id="BoardReel"
      component={BoardReel}
      durationInFrames={Math.ceil(boardSample.durationSec * boardSample.fps)}
      fps={boardSample.fps}
      width={boardSample.width}
      height={boardSample.height}
      defaultProps={boardSample}
      calculateMetadata={({ props }: { props: BoardProps }) => ({
        durationInFrames: Math.ceil(props.durationSec * props.fps),
        fps: props.fps,
        width: props.width,
        height: props.height,
      })}
    />
    <Composition
      id="StudioReel"
      component={StudioReel}
      durationInFrames={Math.ceil(boardSample.durationSec * boardSample.fps)}
      fps={boardSample.fps}
      width={boardSample.width}
      height={boardSample.height}
      defaultProps={boardSample}
      calculateMetadata={({ props }: { props: BoardProps }) => ({
        durationInFrames: Math.ceil(props.durationSec * props.fps),
        fps: props.fps,
        width: props.width,
        height: props.height,
      })}
    />
    <Composition id="StudioDemo" component={StudioReel} durationInFrames={Math.ceil(studioDemo.durationSec * studioDemo.fps)} fps={studioDemo.fps} width={studioDemo.width} height={studioDemo.height} defaultProps={studioDemo} />
    <Composition
      id="SceneReel"
      component={SceneReel}
      durationInFrames={Math.ceil(sceneDemo.durationSec * sceneDemo.fps)}
      fps={sceneDemo.fps}
      width={sceneDemo.width}
      height={sceneDemo.height}
      defaultProps={sceneDemo}
      calculateMetadata={({ props }: { props: SceneReelProps }) => ({
        durationInFrames: Math.ceil(props.durationSec * props.fps),
        fps: props.fps,
        width: props.width,
        height: props.height,
      })}
    />
    <Composition
      id="SlideshowReel"
      component={SlideshowReel}
      durationInFrames={Math.ceil(slideshowDemo.durationSec * slideshowDemo.fps)}
      fps={slideshowDemo.fps}
      width={slideshowDemo.width}
      height={slideshowDemo.height}
      defaultProps={slideshowDemo}
      calculateMetadata={({ props }: { props: SlideshowProps }) => ({
        durationInFrames: Math.max(1, Math.ceil(props.durationSec * props.fps)),
        fps: props.fps,
        width: props.width,
        height: props.height,
      })}
    />
      <Composition
      id="CanvasPost"
      component={CanvasPost}
      width={1080}
      height={1440}
      fps={30}
      durationInFrames={150}
      defaultProps={{spec: samplePost}}
      calculateMetadata={({props}) => ({durationInFrames: postDuration(props.spec)})}
    />
    <Composition
      id="CanvasReel"
      component={CanvasReel}
      durationInFrames={canvasDuration(sampleCanvasVoiced)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{spec: sampleCanvasVoiced}}
      calculateMetadata={async ({props}: {props: {spec: typeof sampleCanvas}}) => {
        const beats = props.spec.musicSrc && !props.spec.beats ? await detectBeats(props.spec.musicSrc) : props.spec.beats;
        return {durationInFrames: canvasDuration(props.spec), props: {...props, spec: {...props.spec, ...(beats ? {beats} : {})}}};
      }}
    />
    <Authored />
  </>
);
