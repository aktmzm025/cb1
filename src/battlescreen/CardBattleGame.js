import React, { useState, useMemo, useCallback, useEffect } from 'react';
import ImageManager from '../utils/imageManager';
import './CardBattleGame.css';

const CardBattleGame = ({ selectedCharacter, onBattleWin, onBattleLose, playerInventory }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [animatingCard, setAnimatingCard] = useState(null);
  const [showSkillEffect, setShowSkillEffect] = useState(false);
  const [showAttackEffect, setShowAttackEffect] = useState(false);
  const [playerHp, setPlayerHp] = useState(47);
  const [enemyHp, setEnemyHp] = useState(50);
  const [playerEnergy, setPlayerEnergy] = useState(4);
  const [maxEnergy] = useState(4);
  const [battleLog, setBattleLog] = useState([]);

  useEffect(() => {
    // 배틀 스크린 이미지 프리로드
    ImageManager.preloadBattleImages().catch(console.error);
  }, []);

  // 선택된 캐릭터 정보로 초기 HP 설정
  useEffect(() => {
    if (selectedCharacter) {
      setPlayerHp(selectedCharacter.hp);
    }
  }, [selectedCharacter]);

  // 승리/패배 체크
  useEffect(() => {
    if (enemyHp <= 0) {
      // 승리 처리
      setTimeout(() => {
        if (onBattleWin) {
          onBattleWin();
        }
      }, 2000);
    } else if (playerHp <= 0) {
      // 패배 처리
      setTimeout(() => {
        if (onBattleLose) {
          onBattleLose();
        }
      }, 2000);
    }
  }, [playerHp, enemyHp, onBattleWin, onBattleLose]);

  const cards = useMemo(() => [
    { 
      id: 1, 
      name: '화염구', 
      cost: 1, 
      type: '공격', 
      element: 'fire',
      skillIcon: '🔥',
      description: '6의 화염 피해',
      skillImage: '🔥',
      damage: 6
    },
    { 
      id: 2, 
      name: '물의 구슬', 
      cost: 1, 
      type: '공격', 
      element: 'water',
      skillIcon: '💧',
      description: '6의 물 피해',
      skillImage: '💧',
      damage: 6
    },
    { 
      id: 3, 
      name: '자연의 구슬', 
      cost: 1, 
      type: '공격', 
      element: 'nature',
      skillIcon: '🌿',
      description: '6의 자연 피해',
      skillImage: '🌿',
      damage: 6
    },
    { 
      id: 4, 
      name: '무속성 구슬', 
      cost: 1, 
      type: '공격', 
      element: 'none',
      skillIcon: '⚫',
      description: '6의 중립 피해',
      skillImage: '⚫',
      damage: 6
    }
  ], []);

  // 선택된 캐릭터 이미지 가져오기
  const getPlayerImageSrc = () => {
    if (selectedCharacter && selectedCharacter.imageKey) {
      return ImageManager.getCharacterImage(selectedCharacter.imageKey);
    }
    return ImageManager.getBattlePlayer();
  };

  // 플레이어 스탯 정보 가져오기
  const getPlayerStats = () => {
    if (selectedCharacter) {
      return {
        name: selectedCharacter.name,
        hp: playerHp,
        maxHp: selectedCharacter.maxHp,
        level: selectedCharacter.level,
        attack: selectedCharacter.attack,
        luck: selectedCharacter.luck
      };
    }
    return {
      name: "영웅",
      hp: playerHp,
      maxHp: 82,
      level: 1,
      attack: 50,
      luck: 10
    };
  };

  const playerStats = getPlayerStats();

  // 배경 이미지 스타일 가져오기
  const getBattleBackgroundStyle = () => {
    return {
      backgroundImage: `url(${ImageManager.getBattleBackground()})`
    };
  };

  // 카드 배경 이미지 가져오기
  const getCardBackgroundStyle = (element) => {
    return {
      backgroundImage: `url(${ImageManager.getCardBackground(element)})`
    };
  };

  // 이펙트 이미지 가져오기
  const getEffectImageSrc = (element) => {
    return ImageManager.getEffectImage(element);
  };

  // 적 AI 턴
  const enemyTurn = () => {
    // 간단한 적 AI: 플레이어에게 3-7 데미지
    const damage = Math.floor(Math.random() * 5) + 3;
    setPlayerHp(prev => Math.max(0, prev - damage));
    setBattleLog(prev => [...prev, `적이 ${damage} 피해를 입혔습니다!`]);
  };

  // 턴 종료 처리
  const handleEndTurn = () => {
    // 에너지 복구
    setPlayerEnergy(maxEnergy);
    // 적 턴 실행
    setTimeout(() => {
      enemyTurn();
    }, 1000);
  };

  const handleCardClick = useCallback((card) => {
    if (animatingCard || playerEnergy < card.cost) return;

    setSelectedCard(card);
    setAnimatingCard(card.id);
    setShowSkillEffect(true);
    setPlayerEnergy(prev => prev - card.cost);

    // 데미지 계산
    const baseDamage = card.damage;
    const totalDamage = baseDamage + Math.floor(playerStats.attack * 0.1);
    
    const attackTimer = setTimeout(() => {
      setShowAttackEffect(true);
      // 적에게 데미지 적용
      setEnemyHp(prev => Math.max(0, prev - totalDamage));
      setBattleLog(prev => [...prev, `${card.name}이(가) ${totalDamage} 피해를 입혔습니다!`]);
    }, 1000);

    const resetTimer = setTimeout(() => {
      setAnimatingCard(null);
      setSelectedCard(null);
      setShowSkillEffect(false);
      setShowAttackEffect(false);
    }, 2000);

    return () => {
      clearTimeout(attackTimer);
      clearTimeout(resetTimer);
    };
  }, [animatingCard, playerEnergy, playerStats.attack]);

  // 승리/패배 상태 확인
  const gameStatus = useMemo(() => {
    if (enemyHp <= 0) return 'victory';
    if (playerHp <= 0) return 'defeat';
    return 'ongoing';
  }, [playerHp, enemyHp]);

  return (
    <div className="game-container">
      <div 
        className="battle-area" 
        style={getBattleBackgroundStyle()}
      >
        <div className="player">
          <img 
            src={getPlayerImageSrc()} 
            alt="Player" 
            className="player-sprite" 
          />
          <div className="player-stats">
            <div className="player-health">❤️ {playerStats.hp}/{playerStats.maxHp}</div>
            <div className="player-energy">⚡ Lv.{playerStats.level}</div>
          </div>
        </div>

        <div className="enemy">
          <img 
            src={ImageManager.getBattleEnemy()} 
            alt="Enemy" 
            className="enemy-sprite" 
          />
          <div className="enemy-health">{enemyHp}/50</div>
          {showAttackEffect && selectedCard && (
            <div className="card-effect">
              <img 
                src={getEffectImageSrc(selectedCard.element)} 
                alt="Effect" 
                className="effect-image" 
              />
            </div>
          )}
        </div>

        {/* 게임 상태 메시지 */}
        {gameStatus === 'victory' && (
          <div className="game-status victory">
            <h2>승리!</h2>
            <p>보상 화면으로 이동 중...</p>
          </div>
        )}
        
        {gameStatus === 'defeat' && (
          <div className="game-status defeat">
            <h2>패배!</h2>
            <p>메인 화면으로 돌아갑니다...</p>
          </div>
        )}

        {showSkillEffect && selectedCard && (
          <div className="selected-card-display">
            <div 
              className="skill-card" 
              style={getCardBackgroundStyle(selectedCard.element)}
            >
              <div className="skill-cost">{selectedCard.cost}</div>
              <div className="skill-name">{selectedCard.name}</div>
              <div className="skill-icon">
                <span className="skill-emoji">{selectedCard.skillImage}</span>
              </div>
              <div className="skill-description">{selectedCard.description}</div>
            </div>
          </div>
        )}
      </div>

      <div className="card-deck">
        <div className="energy-display">{playerEnergy}/{maxEnergy}</div>
        <div className="cards-container">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`card card-${card.element} ${playerEnergy < card.cost ? 'disabled' : ''}`}
              style={getCardBackgroundStyle(card.element)}
              onClick={() => handleCardClick(card)}
            >
              <div className="card-cost">{card.cost}</div>
              <div className="card-name">{card.name}</div>
              <div className="card-image">
                <span className="card-emoji">{card.skillIcon}</span>
              </div>
              <div className="card-description">{card.description}</div>
              <div className="card-type">{card.type}</div>
            </div>
          ))}
        </div>
        <button 
          className="end-turn-btn"
          onClick={handleEndTurn}
          disabled={gameStatus !== 'ongoing'}
        >
          턴 종료
        </button>
      </div>

      {/* 배틀 로그 (옵션) */}
      {battleLog.length > 0 && (
        <div className="battle-log">
          {battleLog.slice(-3).map((log, index) => (
            <div key={index} className="log-entry">{log}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default React.memo(CardBattleGame);