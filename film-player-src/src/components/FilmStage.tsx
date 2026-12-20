import { Scene01Opening } from './scenes/Scene01Opening';
import { Scene02Contradiction } from './scenes/Scene02Contradiction';
import { Scene03Decade } from './scenes/Scene03Decade';
import { Scene04Dimensions } from './scenes/Scene04Dimensions';
import { Scene05Revelation } from './scenes/Scene05Revelation';
import { Scene06Conclusion } from './scenes/Scene06Conclusion';
import { Scene07Identity } from './scenes/Scene07Identity';

interface FilmStageProps {
  time: number; // 0..120
}

export function FilmStage({ time }: FilmStageProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#071C33]">
      {time < 12.2 && <Scene01Opening t={time} />}
      {time >= 11.8 && time < 27.2 && (
        <div className="absolute inset-0">
          <Scene02Contradiction t={time} />
        </div>
      )}
      {time >= 26.8 && time < 45.2 && (
        <div className="absolute inset-0">
          <Scene03Decade t={time} />
        </div>
      )}
      {time >= 44.8 && time < 70.2 && (
        <div className="absolute inset-0">
          <Scene04Dimensions t={time} />
        </div>
      )}
      {time >= 69.8 && time < 95.2 && (
        <div className="absolute inset-0">
          <Scene05Revelation t={time} />
        </div>
      )}
      {time >= 94.8 && time < 112.2 && (
        <div className="absolute inset-0">
          <Scene06Conclusion t={time} />
        </div>
      )}
      {time >= 111.8 && (
        <div className="absolute inset-0">
          <Scene07Identity t={time} />
        </div>
      )}

      {/* Subtle cinema film grain overlay */}
      <div className="absolute inset-0 film-grain pointer-events-none" />
    </div>
  );
}
