import React from 'react';
import {render, fireEvent, waitFor} from '@testing-library/react-native';
import {NavigationContainer} from '@react-navigation/native';
import MoodLogScreen from '../screens/MoodLogScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      setOptions: jest.fn(),
    }),
  };
});

describe('MoodLogScreen', () => {
  const renderScreen = () =>
    render(
      <NavigationContainer>
        <MoodLogScreen/>
      </NavigationContainer>
    );

  it('renders the mood slider and log Mood button', async () => {
    const {getByText} = renderScreen();
    const logButton = getByText(/log mood/i);
    expect(logButton).toBeTruthy();
    fireEvent.press(logButton);
    const modalHeader = await waitFor(() => getByText(/how are you feeling today/i));
    expect(modalHeader).toBeTruthy();
  });

  it('logs mood and saves to AsyncStorage', async () => {
    const {getByText, getByTestId} = renderScreen();
    fireEvent.press(getByText(/log mood/i));
    const saveButton = await waitFor(() => getByTestId('save-mood-button'));
    fireEvent.press(saveButton);
    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });
});
