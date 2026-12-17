import React from 'react';
import { GyroIcon, KeyboardIcon } from './Icons';
import { MotionSensorsSection } from './MotionSensorsSection';
import { Reveal } from './Reveal';
import { TypingRhythmSection } from './TypingRhythmSection';

export type DemoTab = 'typing' | 'motion';

interface LiveDemosSectionProps {
  activeTab: DemoTab;
  onSelectTab: (tab: DemoTab) => void;
}

export const LiveDemosSection: React.FC<LiveDemosSectionProps> = ({ activeTab, onSelectTab }) => {
  return (
    <section id="live-demos" className="section section-alt">
      <span id="typing-rhythm" className="demo-anchor" aria-hidden="true" />
      <span id="motion-sensors" className="demo-anchor" aria-hidden="true" />

      <div className="container">
        <Reveal>
          <div className="section-header demo-hub-header">
            <div>
              <span className="eyebrow">01 · Live Simulators</span>
              <h2 className="section-title">Try ChildSense live on your device</h2>
              <p className="section-lead">
                Test both behavioral signals right away — type naturally to see keystroke + gyro detection, or switch to
                the live 3D motion sensor.
              </p>
            </div>

            <div className="demo-tablist" role="tablist" aria-label="Interactive ChildSense simulators">
              <button
                type="button"
                role="tab"
                id="tab-typing"
                aria-selected={activeTab === 'typing'}
                aria-controls="panel-typing"
                className={`demo-tab ${activeTab === 'typing' ? 'is-active' : ''}`}
                onClick={() => onSelectTab('typing')}
              >
                <KeyboardIcon size={18} />
                <span>Typing &amp; Age Demo</span>
              </button>
              <button
                type="button"
                role="tab"
                id="tab-motion"
                aria-selected={activeTab === 'motion'}
                aria-controls="panel-motion"
                className={`demo-tab ${activeTab === 'motion' ? 'is-active' : ''}`}
                onClick={() => onSelectTab('motion')}
              >
                <GyroIcon size={18} />
                <span>3D Motion Sensor</span>
              </button>
            </div>
          </div>
        </Reveal>

        <div id="panel-typing" role="tabpanel" aria-labelledby="tab-typing" hidden={activeTab !== 'typing'}>
          <TypingRhythmSection embedded />
        </div>

        <div id="panel-motion" role="tabpanel" aria-labelledby="tab-motion" hidden={activeTab !== 'motion'}>
          <MotionSensorsSection embedded />
        </div>
      </div>
    </section>
  );
};
