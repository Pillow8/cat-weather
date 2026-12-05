import type { CatBreedId } from '../../domain/petCatalog';
import type { CatMood } from '../../domain/types';

interface CatBreedProps {
  breed: CatBreedId;
  mood: CatMood;
  isSleeping?: boolean;
  hideMouth?: boolean;
  hideEyes?: boolean;
}

const INK = '#2F2A26';

export type PetExpression = 'happy' | 'sleep' | 'squint' | 'alert' | 'calm';

export function resolvePetExpression(mood: CatMood, isSleeping = false): PetExpression {
  if (isSleeping) return 'sleep';
  if (mood === 'sunny_day') return 'happy';
  if (mood === 'stormy') return 'alert';
  return 'calm';
}

function SoftBlush({ eyeY, offsetX }: { eyeY: number; offsetX: number }) {
  const lx = 140 - offsetX - 4.5;
  const rx = 140 + offsetX + 4.5;
  return (
    <g aria-hidden="true">
      <ellipse cx={lx} cy={eyeY + 6.5} rx="3.8" ry="2.1" fill="rgba(216, 134, 114, 0.24)" />
      <ellipse cx={rx} cy={eyeY + 6.5} rx="3.8" ry="2.1" fill="rgba(216, 134, 114, 0.24)" />
    </g>
  );
}

/**
 * Cute, warm picture-book eyes designed to avoid uncanny valley:
 * plush rounded dark-ink oval eyes + soft top-left sparkle + subtle bottom crescent tint + soft blush.
 */
function CatEyes({
  expr,
  eyeY,
  offsetX,
  irisColor,
}: {
  expr: PetExpression;
  eyeY: number;
  offsetX: number;
  irisColor?: string;
  slanted?: boolean;
}) {
  const lx = 140 - offsetX;
  const rx = 140 + offsetX;

  if (expr === 'happy') {
    return (
      <>
        <SoftBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 4.2} ${eyeY + 1.2}C${lx - 2} ${eyeY - 2.8} ${lx + 2} ${eyeY - 2.8} ${lx + 4.2} ${eyeY + 1.2}M${rx - 4.2} ${eyeY + 1.2}C${rx - 2} ${eyeY - 2.8} ${rx + 2} ${eyeY - 2.8} ${rx + 4.2} ${eyeY + 1.2}`}
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (expr === 'sleep') {
    return (
      <>
        <SoftBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 4.2} ${eyeY - 0.2}C${lx - 2} ${eyeY + 3.2} ${lx + 2} ${eyeY + 3.2} ${lx + 4.2} ${eyeY - 0.2}M${rx - 4.2} ${eyeY - 0.2}C${rx - 2} ${eyeY + 3.2} ${rx + 2} ${eyeY + 3.2} ${rx + 4.2} ${eyeY - 0.2}`}
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (expr === 'squint') {
    return (
      <>
        <SoftBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 3.8} ${eyeY - 1}C${lx - 1} ${eyeY + 0.6} ${lx + 1.8} ${eyeY + 0.6} ${lx + 3.6} ${eyeY - 0.4}M${rx + 3.8} ${eyeY - 1}C${rx + 1} ${eyeY + 0.6} ${rx - 1.8} ${eyeY + 0.6} ${rx - 3.6} ${eyeY - 0.4}`}
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    );
  }

  return (
    <>
      <SoftBlush eyeY={eyeY} offsetX={offsetX} />
      {expr === 'alert' && (
        <path
          d={`M${lx - 3.5} ${eyeY - 5.2}L${lx + 2.5} ${eyeY - 6.6}M${rx + 3.5} ${eyeY - 5.2}L${rx - 2.5} ${eyeY - 6.6}`}
          stroke={INK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      <ellipse cx={lx} cy={eyeY} rx="3.2" ry="3.5" fill={INK} />
      <ellipse cx={rx} cy={eyeY} rx="3.2" ry="3.5" fill={INK} />
      {irisColor && (
        <>
          <path
            d={`M${lx - 2} ${eyeY + 1.4}Q${lx} ${eyeY + 3.1} ${lx + 2} ${eyeY + 1.4}`}
            stroke={irisColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${rx - 2} ${eyeY + 1.4}Q${rx} ${eyeY + 3.1} ${rx + 2} ${eyeY + 1.4}`}
            stroke={irisColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <circle cx={lx - 1.1} cy={eyeY - 1.2} r="1.25" fill="#FFFDF9" />
      <circle cx={rx - 1.1} cy={eyeY - 1.2} r="1.25" fill="#FFFDF9" />
      <circle cx={lx + 1.1} cy={eyeY + 1} r="0.55" fill="rgba(255,253,249,0.75)" />
      <circle cx={rx + 1.1} cy={eyeY + 1} r="0.55" fill="rgba(255,253,249,0.75)" />
    </>
  );
}

function CatNoseMouth({ y, noseColor = '#C98A7A' }: { y: number; noseColor?: string }) {
  return (
    <>
      <path
        d={`M137.8 ${y - 2.2}H142.2L140 ${y + 0.5}Z`}
        fill={noseColor}
        stroke={INK}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={`M135.5 ${y + 3.2}C137.6 ${y + 5} 140 ${y + 3.4} 140 ${y + 1.4}C140 ${y + 3.4} 142.4 ${y + 5} 144.5 ${y + 3.2}`}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  );
}

function CatWhiskers({ y, spread = 28 }: { y: number; spread?: number }) {
  return (
    <path
      d={`M${140 - spread} ${y - 2}L${140 - spread - 12} ${y - 4}M${140 - spread} ${y + 3}L${140 - spread - 11} ${y + 5}M${140 + spread} ${y - 2}L${140 + spread + 12} ${y - 4}M${140 + spread} ${y + 3}L${140 + spread + 11} ${y + 5}`}
      stroke={INK}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  );
}

/**
 * Renders the distinct CFA-grounded silhouette, coat markings, ear geometry,
 * and tail for all 6 major domestic cat breeds.
 */
export function CatBreedBody({ breed, mood }: Pick<CatBreedProps, 'breed' | 'mood'>) {
  const isWindy = mood === 'windy';
  const tailClass = isWindy ? 'cat-wind-sway' : 'cat-tail';

  // 1. 大橘猫 (Orange Tabby): sturdy warm ginger body + ringed thick tail
  if (breed === 'cat-orange') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '170px 154px' }}
          d="M168 158C188 158 198 144 195 128C193 118 184 117 182 124C181 130 185 138 176 146"
          fill="#E8BA8B"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Ringed tail stripes */}
        <path d="M188 134L194 132M186 144L192 145" stroke="#C67D53" strokeWidth="2.2" strokeLinecap="round" />
        {/* Torso */}
        <path
          d="M108 168C105 142 112 122 125 116H155C168 122 175 142 172 168Z"
          fill="#E8BA8B"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Cream belly bib */}
        <path d="M126 122C132 132 148 132 154 122L157 166H123Z" fill="#FAF2E4" />
        {/* Side ginger tabby stripes */}
        <path d="M111 140H120M110 149H119M160 140H169M161 149H170" stroke="#C67D53" strokeWidth="2.2" strokeLinecap="round" />
        {/* Paws */}
        <path d="M124 168C124 161 134 161 135 168M145 168C146 161 156 161 156 168" fill="#FAF2E4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 2. 英短蓝猫 (British Shorthair): cobby wide muscular body + thick rounded tail + muted blue-grey
  if (breed === 'cat-british') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '172px 156px' }}
          d="M170 160C188 160 198 150 195 138C192 130 183 132 184 140C184 146 179 150 172 150"
          fill="#AAB5BD"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M104 168C100 141 108 122 123 116H157C172 122 180 141 176 168Z"
          fill="#AAB5BD"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Subtle lighter blue-grey chest sheen */}
        <ellipse cx="140" cy="144" rx="16" ry="18" fill="rgba(250,246,240,0.22)" />
        <path d="M123 168C123 160 134 160 135 168M145 168C146 160 157 160 157 168" fill="#B8C2C9" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 3. 布偶猫 (Ragdoll): cream longhair body + fluffy ruff + plumed seal-brown tail
  if (breed === 'cat-ragdoll') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '170px 154px' }}
          d="M168 158C188 160 202 146 200 126C198 114 187 112 183 122C179 131 182 142 172 147"
          fill="#8A7667"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M106 168C103 142 110 122 124 116H156C170 122 177 142 174 168Z"
          fill="#F9F4EC"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Signature Ragdoll fluffy neck ruff */}
        <path
          d="M118 118C121 128 129 133 140 133C151 133 159 128 162 118"
          fill="#FFFDF9"
          stroke="#D7CEC2"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M124 168C124 161 134 161 135 168M145 168C146 161 156 161 156 168" fill="#FFFDF9" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 4. 美短虎斑 (American Shorthair Silver Tabby): silver coat + bold classic dark swirl stripes
  if (breed === 'cat-american') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '169px 154px' }}
          d="M167 158C186 158 196 144 193 128C191 120 183 119 182 126"
          fill="none"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          className={tailClass}
          style={{ transformOrigin: '169px 154px' }}
          d="M167 158C186 158 196 144 193 128C191 120 183 119 182 126"
          fill="none"
          stroke="#D4D3CE"
          strokeWidth="2.6"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <path
          d="M109 168C106 142 113 122 125 116H155C167 122 174 142 171 168Z"
          fill="#D7D6D1"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Classic tabby chest necklace & flank swirls */}
        <path d="M125 127C133 132 147 132 155 127" stroke="#4D4A47" strokeWidth="2" strokeLinecap="round" />
        <path d="M112 142C118 140 123 144 121 151M168 142C162 140 157 144 159 151" stroke="#4D4A47" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M124 168C124 161 134 161 135 168M145 168C146 161 156 161 156 168" fill="#E8E7E3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 5. 三花猫 (Calico): white coat + unmistakable asymmetric ginger & charcoal patches
  if (breed === 'cat-calico') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '169px 154px' }}
          d="M167 158C186 158 195 144 192 128C190 120 183 120 182 126"
          fill="none"
          stroke="#49423D"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <path
          d="M109 168C106 142 113 122 125 116H155C167 122 174 142 171 168Z"
          fill="#FBF8F3"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Asymmetric calico body patches */}
        <path d="M109 144C116 138 124 143 124 155C124 162 116 166 109 165Z" fill="#D98D59" />
        <path d="M170 135C161 134 155 142 157 152C159 160 166 163 171 161Z" fill="#49423D" />
        <path d="M109 168C106 142 113 122 125 116H155C167 122 174 142 171 168Z" fill="none" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M124 168C124 161 134 161 135 168M145 168C146 161 156 161 156 168" fill="#FBF8F3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 6. 暹罗猫 (Siamese): slender lithe cream body + dark seal paws & long thin whip tail
  return (
    <g>
      <path
        className={tailClass}
        style={{ transformOrigin: '164px 154px' }}
        d="M163 160C184 160 198 148 201 127C203 115 196 112 193 119"
        fill="none"
        stroke="#4D3F36"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M115 168C113 144 118 124 128 117H152C162 124 167 144 165 168Z"
        fill="#EFE5D6"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Signature dark chocolate seal paws */}
      <path d="M126 168C126 160 135 160 136 168M144 168C145 160 154 160 154 168" fill="#4D3F36" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
    </g>
  );
}

export function CatBreedHead({ breed, mood, isSleeping = false, hideMouth = false, hideEyes = false }: CatBreedProps) {
  const expr = resolvePetExpression(mood, isSleeping);

  // 1. 大橘猫 (Orange Tabby)
  if (breed === 'cat-orange') {
    return (
      <g>
        <path
          d="M111 101C108 88 112 75 117 66L128 77C134 75 146 75 152 77L163 66C168 75 172 88 169 101C165 113 154 119 140 119C126 119 115 113 111 101Z"
          fill="#E8BA8B"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Inner ears */}
        <path d="M117 78L119 71L124 77M163 78L161 71L156 77" fill="#DFAD9B" opacity="0.65" />
        {/* Cream muzzle & chin */}
        <ellipse cx="140" cy="109" rx="14" ry="8.5" fill="#FAF2E4" />
        {/* Classic M tabby forehead marking + cheek stripes */}
        <path d="M134 83L137 78L140 83L143 78L146 83" stroke="#B96F46" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M113 96H121M114 102H120M167 96H159M166 102H160" stroke="#B96F46" strokeWidth="1.8" strokeLinecap="round" />
        {!hideEyes && <CatEyes expr={expr} eyeY={96} offsetX={10} />}
        {!hideMouth && <CatNoseMouth y={104} />}
        <CatWhiskers y={103} spread={28} />
      </g>
    );
  }

  // 2. 英短蓝猫 (British Shorthair): wide round chubby cheeks + small wide-set rounded ears + amber eyes
  if (breed === 'cat-british') {
    return (
      <g>
        {/* Small rounded wide-set ears */}
        <path
          d="M111 86C109 77 112 70 118 70C123 70 126 75 127 79M169 86C171 77 168 70 162 70C157 70 154 75 153 79"
          fill="#AAB5BD"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Wide chubby circular head */}
        <ellipse cx="140" cy="99" rx="33" ry="22.5" fill="#AAB5BD" stroke={INK} strokeWidth="2.1" />
        {/* Round jowls highlight */}
        <ellipse cx="133" cy="107" rx="8" ry="6" fill="rgba(250,246,240,0.22)" />
        <ellipse cx="147" cy="107" rx="8" ry="6" fill="rgba(250,246,240,0.22)" />
        {!hideEyes && <CatEyes expr={expr} eyeY={96} offsetX={11.5} irisColor="#CFA058" />}
        {!hideMouth && <CatNoseMouth y={105} noseColor="#747D84" />}
        <CatWhiskers y={104} spread={31} />
      </g>
    );
  }

  // 3. 布偶猫 (Ragdoll): signature inverted-V bicolor mask + vivid muted blue eyes
  if (breed === 'cat-ragdoll') {
    return (
      <g>
        <path
          d="M111 101C108 88 112 75 117 65L128 76C134 74.5 146 74.5 152 76L163 65C168 75 172 88 169 101C165 113 154 119 140 119C126 119 115 113 111 101Z"
          fill="#FBF8F3"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Signature seal-brown bicolor inverted-V mask */}
        <path
          d="M117 66L128 76.5L139 84L126 105C119 105 113 102 111.5 96C110 86 113 75 117 66Z"
          fill="#7A6556"
        />
        <path
          d="M163 66L152 76.5L141 84L154 105C161 105 167 102 168.5 96C170 86 167 75 163 66Z"
          fill="#7A6556"
        />
        {/* Re-stroke head outline crisply over mask */}
        <path
          d="M111 101C108 88 112 75 117 65L128 76C134 74.5 146 74.5 152 76L163 65C168 75 172 88 169 101C165 113 154 119 140 119C126 119 115 113 111 101Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {!hideEyes && <CatEyes expr={expr} eyeY={96} offsetX={10} irisColor="#6F95AE" />}
        {!hideMouth && <CatNoseMouth y={104.5} noseColor="#DCA79C" />}
        <CatWhiskers y={103} spread={28} />
      </g>
    );
  }

  // 4. 美短银虎斑 (American Shorthair Silver Tabby)
  if (breed === 'cat-american') {
    return (
      <g>
        <path
          d="M111 100C108 87 112 75 117 66L128 77C134 75.5 146 75.5 152 77L163 66C168 75 172 87 169 100C165 112 154 118 140 118C126 118 115 112 111 100Z"
          fill="#D7D6D1"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <ellipse cx="140" cy="108" rx="12" ry="7.5" fill="#F4F3F0" />
        {/* Crisp charcoal M forehead & cheek tabby stripes */}
        <path d="M133 84L136.5 78L140 83.5L143.5 78L147 84" stroke="#474441" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M112 94L122 96M113 101L122 101M168 94L158 96M167 101L158 101" stroke="#474441" strokeWidth="1.9" strokeLinecap="round" />
        {!hideEyes && <CatEyes expr={expr} eyeY={96} offsetX={10} irisColor="#8CA47E" />}
        {!hideMouth && <CatNoseMouth y={104.5} noseColor="#C28D80" />}
        <CatWhiskers y={103} spread={28} />
      </g>
    );
  }

  // 5. 三花猫 (Calico): white face with asymmetric ginger & charcoal patches
  if (breed === 'cat-calico') {
    return (
      <g>
        <path
          d="M111 100C108 87 112 75 117 66L128 77C134 75.5 146 75.5 152 77L163 66C168 75 172 87 169 100C165 112 154 118 140 118C126 118 115 112 111 100Z"
          fill="#FBF8F3"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Left charcoal patch covering left ear + brow */}
        <path d="M117 66L128 77C133 76 137 78 135 88C130 93 118 93 111.5 91C111 81 113 73 117 66Z" fill="#49423D" />
        {/* Right ginger patch covering right ear + cheek */}
        <path d="M163 66L152 77C148 84 152 98 164 104C169 98 170 81 163 66Z" fill="#D98D59" />
        <path
          d="M111 100C108 87 112 75 117 66L128 77C134 75.5 146 75.5 152 77L163 66C168 75 172 87 169 100C165 112 154 118 140 118C126 118 115 112 111 100Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {!hideEyes && <CatEyes expr={expr} eyeY={96} offsetX={10} />}
        {!hideMouth && <CatNoseMouth y={104.5} noseColor="#DCA79C" />}
        <CatWhiskers y={103} spread={28} />
      </g>
    );
  }

  // 6. 暹罗猫 (Siamese): fine triangular wedge head + huge flared pointed ears + seal mask + blue almond eyes
  return (
    <g>
      {/* Large flared pointed ears */}
      <path
        d="M117 95L106 64L130 77C135 75.5 145 75.5 150 77L174 64L163 95C159 109 150 118 140 118C130 118 121 109 117 95Z"
        fill="#EFE5D6"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Dark seal ear fills */}
      <path d="M117 90L107.5 66L128 77.5Z" fill="#4D3F36" />
      <path d="M163 90L172.5 66L152 77.5Z" fill="#4D3F36" />
      {/* Signature dark chocolate oval face mask */}
      <ellipse cx="140" cy="101" rx="18" ry="13.5" fill="#4D3F36" />
      {/* Crisp head outline */}
      <path
        d="M117 95L106 64L130 77C135 75.5 145 75.5 150 77L174 64L163 95C159 109 150 118 140 118C130 118 121 109 117 95Z"
        fill="none"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {!hideEyes && (
        expr === 'sleep' ? (
          <path
            d="M127 97C129 100 133 100 135 97M145 97C147 100 151 100 153 97"
            stroke="#EADFD1"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        ) : expr === 'happy' ? (
          <path
            d="M127 98C129 94.6 133 94.6 135 98M145 98C147 94.6 151 94.6 153 98"
            stroke="#EADFD1"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        ) : expr === 'squint' ? (
          <path
            d="M127.5 96.5C130 98 132.5 98 134.5 97M152.5 96.5C150 98 147.5 98 145.5 97"
            stroke="#EADFD1"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : (
          <g>
            {/* Siamese dark mask needs soft icy-blue plush eyes with crisp highlights */}
            <ellipse cx={131} cy={97} rx="3.2" ry="3.4" fill="#231D1A" />
            <ellipse cx={149} cy={97} rx="3.2" ry="3.4" fill="#231D1A" />
            <path d="M129 98.4Q131 100 133 98.4M147 98.4Q149 100 151 98.4" stroke="#8EB8D1" strokeWidth="1.45" strokeLinecap="round" fill="none" />
            <circle cx={129.9} cy={95.8} r="1.25" fill="#FFFDF9" />
            <circle cx={147.9} cy={95.8} r="1.25" fill="#FFFDF9" />
            <circle cx={132.1} cy={98} r="0.55" fill="rgba(255,253,249,0.75)" />
            <circle cx={150.1} cy={98} r="0.55" fill="rgba(255,253,249,0.75)" />
          </g>
        )
      )}
      {!hideMouth && (
        <>
          <path d="M138.2 103.5H141.8L140 105.8Z" fill="#2A221E" />
          <path d="M136.5 108.5C138.2 109.8 140 108.6 140 107.2C140 108.6 141.8 109.8 143.5 108.5" stroke="#D5C7B6" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      <CatWhiskers y={104} spread={23} />
    </g>
  );
}
