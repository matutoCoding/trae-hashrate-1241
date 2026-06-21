import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { SettingsProvider } from './store/settings';
import './app.scss';

function App(props) {
  useEffect(() => {});

  useDidShow(() => {});

  useDidHide(() => {});

  return (
    <SettingsProvider>
      {props.children}
    </SettingsProvider>
  );
}

export default App;
