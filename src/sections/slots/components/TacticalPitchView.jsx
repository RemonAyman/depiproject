import React from 'react';
import { Badge } from 'react-bootstrap';

/**
 * Interactive mini-pitch diagram displaying filled player spots vs needed open spots.
 */
export default function TacticalPitchView({ totalCapacity, joinedPlayers }) {
  const spots = Array.from({ length: totalCapacity }, (_, index) => {
    const player = joinedPlayers[index] || null;
    return { index, player };
  });

  const neededCount = Math.max(0, totalCapacity - joinedPlayers.length);

  return (
    <div className="tactical-pitch-box p-3 d-flex flex-column justify-content-between">
      {/* Center line & circle decoration */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          width: '2px',
          background: 'rgba(255,255,255,0.45)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '74px',
          height: '74px',
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.45)',
          pointerEvents: 'none',
        }}
      />

      <div className="d-flex justify-content-between align-items-center position-relative mb-2">
        <Badge bg="dark" className="bg-opacity-75">
          تشكيل الملعب ({joinedPlayers.length} / {totalCapacity} لاعب)
        </Badge>
        {neededCount > 0 ? (
          <Badge bg="warning" text="dark">
            محتاجين {neededCount} فرد لإكمال الماتش
          </Badge>
        ) : (
          <Badge bg="success">العدد مكتمل</Badge>
        )}
      </div>

      <div className="d-flex flex-wrap gap-2 justify-content-center position-relative my-2">
        {spots.map(({ index, player }) =>
          player ? (
            <div
              key={player.id || index}
              className="d-flex flex-column align-items-center"
              title={`${player.name} (${player.position})`}
              style={{ width: '54px' }}
            >
              <div
                className="avatar-circle text-white shadow-sm border border-white"
                style={{ backgroundColor: player.avatarBg || '#16a34a' }}
              >
                {player.name.slice(0, 2)}
              </div>
              <span
                className="text-white fw-semibold text-truncate w-100 text-center mt-1"
                style={{ fontSize: '0.68rem', textShadow: '0 1px 3px #000' }}
              >
                {player.name.split(' ')[0]}
              </span>
            </div>
          ) : (
            <div
              key={`empty-${index}`}
              className="d-flex flex-column align-items-center"
              title="مكان فاضي - محتاجين لاعب"
              style={{ width: '54px' }}
            >
              <div
                className="avatar-circle pulse-needed"
                style={{
                  backgroundColor: 'rgba(250, 204, 21, 0.2)',
                  border: '2px dashed #fde047',
                  color: '#fde047',
                }}
              >
                +
              </div>
              <span
                className="text-warning fw-semibold mt-1"
                style={{ fontSize: '0.68rem', textShadow: '0 1px 3px #000' }}
              >
                فاضي
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
