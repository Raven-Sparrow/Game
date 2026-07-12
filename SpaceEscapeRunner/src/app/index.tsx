import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SAFE_AREA_TOP = 60;
const HUD_HEIGHT = 110;
const BUTTON_HEIGHT = 110;
const SPACESHIP_WIDTH = Math.min(70, SCREEN_WIDTH * 0.16);
const SPACESHIP_HEIGHT = Math.min(56, SCREEN_HEIGHT * 0.07);
const ASTEROID_SIZE = Math.min(44, SCREEN_WIDTH * 0.11);
const GAME_AREA_HEIGHT = Math.max(300, SCREEN_HEIGHT - SAFE_AREA_TOP - HUD_HEIGHT - BUTTON_HEIGHT - 24);
const SPACESHIP_Y = GAME_AREA_HEIGHT - SPACESHIP_HEIGHT - 16;
const FALL_SPEED = Math.max(4, SCREEN_HEIGHT * 0.007);
const TICK_RATE = 30;

function getRandomX() {
  return Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE);
}

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [asteroidX, setAsteroidX] = useState(getRandomX());
  const [asteroidY, setAsteroidY] = useState(0);
  const [spaceshipX, setSpaceshipX] = useState(
    SCREEN_WIDTH / 2 - SPACESHIP_WIDTH / 2
  );
  const [rotation, setRotation] = useState(0);

  const spaceshipXRef = useRef(spaceshipX);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spinAnim = useRef(new Animated.Value(0)).current;

  const MOVE_STEP = Math.max(24, SCREEN_WIDTH * 0.08);

  useEffect(() => {
    spaceshipXRef.current = spaceshipX;
  }, [spaceshipX]);

  useEffect(() => {
    if (!gameStarted || gameOver) {
      return;
    }

    const spin = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      })
    );

    spin.start();
    return () => spin.stop();
  }, [gameStarted, gameOver, spinAnim]);

  function moveLeft() {
    setSpaceshipX((prevX) => Math.max(0, prevX - MOVE_STEP));
  }

  function moveRight() {
    setSpaceshipX((prevX) =>
      Math.min(SCREEN_WIDTH - SPACESHIP_WIDTH, prevX + MOVE_STEP)
    );
  }

  function startGame() {
    setScore(0);
    setGameOver(false);
    setAsteroidX(getRandomX());
    setAsteroidY(0);
    setRotation(0);
    setGameStarted(true);
  }

  function checkCollision(aX: number, aY: number) {
    const currentSpaceshipX = spaceshipXRef.current;
    const horizontalOverlap =
      aX < currentSpaceshipX + SPACESHIP_WIDTH &&
      aX + ASTEROID_SIZE > currentSpaceshipX;
    const verticalOverlap =
      aY < SPACESHIP_Y + SPACESHIP_HEIGHT && aY + ASTEROID_SIZE > SPACESHIP_Y;
    return horizontalOverlap && verticalOverlap;
  }

  useEffect(() => {
    if (!gameStarted || gameOver) {
      return;
    }

    intervalRef.current = setInterval(() => {
      setAsteroidY((prevY) => {
        const nextY = prevY + FALL_SPEED;

        if (checkCollision(asteroidX, nextY)) {
          setGameOver(true);
          setGameStarted(false);
          setRotation(0);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          return prevY;
        }

        if (nextY > GAME_AREA_HEIGHT) {
          setScore((prevScore) => prevScore + 1);
          setAsteroidX(getRandomX());
          return 0;
        }

        return nextY;
      });
    }, TICK_RATE);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [gameStarted, gameOver, asteroidX]);

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>SPACE ESCAPE RUNNER</Text>
        <View style={styles.scorePill}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.score}>{score}</Text>
        </View>
      </View>

      <View style={styles.gameArea}> 
        <LinearGradient
          colors={['#0B0E1A', '#12172B', '#0A1022']}
          style={styles.backgroundLayer}
        />
        <View style={styles.backgroundLayer2} />
        <View style={styles.backgroundLayer3} />
        <View style={styles.backgroundGlow} />
        <View style={styles.starField} />
        <View style={styles.starField2} />
        <View style={styles.starField3} />
        {gameStarted && !gameOver && (
          <Animated.View
            style={[
              styles.asteroidWrapper,
              {
                left: asteroidX,
                top: asteroidY,
                transform: [
                  {
                    rotate: spinAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                  {
                    rotateX: spinAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '25deg'],
                    }),
                  },
                  {
                    rotateY: spinAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '35deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.asteroidShadow} />
            <View style={styles.asteroidFace} />
            <View style={styles.asteroidSide} />
            <View style={styles.asteroidTop} />
          </Animated.View>
        )}

        <View
          style={[
            styles.spaceshipContainer,
            { left: spaceshipX, top: SPACESHIP_Y },
          ]}
        >
          <View style={styles.rocketFlame} />
          <View style={styles.spaceshipNose} />
          <View style={styles.spaceshipBody}>
            <View style={styles.spaceshipWindow} />
          </View>
          <View style={styles.spaceshipFinsRow}>
            <View style={styles.spaceshipFinLeft} />
            <View style={styles.spaceshipFinRight} />
          </View>
        </View>

        {gameOver && (
          <View style={styles.gameOverOverlay}>
            <Text style={styles.gameOverText}>Game Over</Text>
            <Text style={styles.finalScoreText}>Final Score: {score}</Text>
          </View>
        )}
      </View>

      <View style={styles.bottomPanel}>
        <TouchableOpacity style={styles.button} onPress={startGame}>
          <Text style={styles.buttonText}>
            {gameOver ? 'RESTART' : 'START GAME'}
          </Text>
        </TouchableOpacity>

        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.controlButton} onPress={moveLeft}>
            <Text style={styles.controlButtonText}>◀</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={moveRight}>
            <Text style={styles.controlButtonText}>▶</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0E1A',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SAFE_AREA_TOP,
    paddingHorizontal: 12,
  },
  headerCard: {
    width: '100%',
    maxWidth: SCREEN_WIDTH - 24,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(17, 24, 45, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(76, 211, 255, 0.25)',
    shadowColor: '#4CD3FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1.4,
    textShadowColor: 'rgba(76, 211, 255, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  scorePill: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(143, 163, 255, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreLabel: {
    color: '#8FA3FF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  score: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  gameArea: {
    width: '100%',
    maxWidth: SCREEN_WIDTH - 24,
    flex: 1,
    minHeight: 300,
    backgroundColor: '#0D1326',
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#3B4A78',
    shadowColor: '#0B1020',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 10,
  },
  backgroundLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#111A33',
  },
  backgroundGlow: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(76, 211, 255, 0.08)',
    filter: 'blur(12px)',
  },
  backgroundLayer2: {
    position: 'absolute',
    top: 20,
    left: -30,
    width: '140%',
    height: 80,
    backgroundColor: '#1D2C4E',
    borderRadius: 40,
    transform: [{ rotate: '-8deg' }],
  },
  backgroundLayer3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: '#060B16',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  starField: {
    position: 'absolute',
    top: 14,
    left: 18,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  starField3: {
    position: 'absolute',
    bottom: 26,
    right: 22,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(143, 163, 255, 0.12)',
  },
  starField2: {
    position: 'absolute',
    top: 42,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(76,211,255,0.12)',
  },
  asteroidWrapper: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  asteroidShadow: {
    position: 'absolute',
    width: '86%',
    height: '86%',
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    top: 8,
    left: 6,
    transform: [{ rotate: '8deg' }],
  },
  asteroidFace: {
    width: '84%',
    height: '84%',
    borderRadius: 18,
    backgroundColor: '#A8552E',
    borderWidth: 2,
    borderColor: '#F7C59F',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  asteroidSide: {
    position: 'absolute',
    width: 12,
    height: '70%',
    right: 2,
    top: '12%',
    backgroundColor: '#7C3B19',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    transform: [{ rotate: '18deg' }],
  },
  asteroidTop: {
    position: 'absolute',
    width: '58%',
    height: 12,
    top: 4,
    backgroundColor: '#D98D4A',
    borderRadius: 10,
    transform: [{ rotate: '-16deg' }],
  },
  rocketFlame: {
    width: 24,
    height: 28,
    backgroundColor: '#FFB347',
    borderRadius: 14,
    marginBottom: -4,
    shadowColor: '#FFB347',
    shadowOpacity: 0.95,
    shadowRadius: 8,
    elevation: 6,
  },
  spaceshipContainer: {
    position: 'absolute',
    width: SPACESHIP_WIDTH,
    height: SPACESHIP_HEIGHT,
    alignItems: 'center',
  },
  spaceshipNose: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderBottomWidth: 22,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#7CE8FF',
  },
  spaceshipBody: {
    width: SPACESHIP_WIDTH - 16,
    height: 28,
    backgroundColor: '#4CD3FF',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#B6F7FF',
    shadowColor: '#4CD3FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
  spaceshipWindow: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0B0E1A',
  },
  spaceshipFinsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: SPACESHIP_WIDTH,
    marginTop: -4,
  },
  spaceshipFinLeft: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderRightWidth: 16,
    borderTopColor: 'transparent',
    borderRightColor: '#2E9FC4',
  },
  spaceshipFinRight: {
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderLeftWidth: 16,
    borderTopColor: 'transparent',
    borderLeftColor: '#2E9FC4',
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 8, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  gameOverText: {
    color: '#FF5C5C',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: 10,
    textShadowColor: 'rgba(255, 92, 92, 0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  finalScoreText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 18,
  },
  button: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: 'rgba(76, 211, 255, 0.18)',
    paddingVertical: 14,
    borderRadius: 999,
    marginVertical: 0,
    borderWidth: 1,
    borderColor: 'rgba(76, 211, 255, 0.45)',
    shadowColor: '#4CD3FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: SCREEN_WIDTH - 24,
    marginTop: 12,
    gap: 10,
  },
  controlButton: {
    flex: 1,
    backgroundColor: 'rgba(30, 36, 64, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(76, 211, 255, 0.45)',
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    shadowColor: '#4CD3FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  controlButtonText: {
    color: '#4CD3FF',
    fontSize: 18,
    fontWeight: '700',
  },
  bottomPanel: {
    width: '100%',
    maxWidth: SCREEN_WIDTH - 24,
    paddingBottom: 18,
    paddingTop: 14,
    paddingHorizontal: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(8, 14, 30, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(76, 211, 255, 0.16)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 9,
  },
});
