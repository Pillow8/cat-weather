import type { DogBreedId } from '../../domain/petCatalog';
import type { CatMood } from '../../domain/types';
import { resolvePetExpression, type PetExpression } from './CatBreedsSvg';

interface DogBreedProps {
  breed: DogBreedId;
  mood: CatMood;
  isSleeping?: boolean;
  hideMouth?: boolean;
  hideEyes?: boolean;
}

const INK = '#2F2A26';

function SoftDogBlush({ eyeY, offsetX }: { eyeY: number; offsetX: number }) {
  const lx = 140 - offsetX - 4.5;
  const rx = 140 + offsetX + 4.5;
  return (
    <g aria-hidden="true">
      <ellipse cx={lx} cy={eyeY + 6.5} rx="3.6" ry="2" fill="rgba(216, 134, 114, 0.22)" />
      <ellipse cx={rx} cy={eyeY + 6.5} rx="3.6" ry="2" fill="rgba(216, 134, 114, 0.22)" />
    </g>
  );
}

function DogEyes({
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
        <SoftDogBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 4} ${eyeY + 1.1}C${lx - 1.8} ${eyeY - 2.6} ${lx + 1.8} ${eyeY - 2.6} ${lx + 4} ${eyeY + 1.1}M${rx - 4} ${eyeY + 1.1}C${rx - 1.8} ${eyeY - 2.6} ${rx + 1.8} ${eyeY - 2.6} ${rx + 4} ${eyeY + 1.1}`}
          stroke={INK}
          strokeWidth="2.05"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (expr === 'sleep') {
    return (
      <>
        <SoftDogBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 4} ${eyeY - 0.1}C${lx - 1.8} ${eyeY + 3} ${lx + 1.8} ${eyeY + 3} ${lx + 4} ${eyeY - 0.1}M${rx - 4} ${eyeY - 0.1}C${rx - 1.8} ${eyeY + 3} ${rx + 1.8} ${eyeY + 3} ${rx + 4} ${eyeY - 0.1}`}
          stroke={INK}
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      </>
    );
  }
  if (expr === 'squint') {
    return (
      <>
        <SoftDogBlush eyeY={eyeY} offsetX={offsetX} />
        <path
          d={`M${lx - 3.6} ${eyeY - 1}C${lx - 1} ${eyeY + 0.6} ${lx + 1.6} ${eyeY + 0.6} ${lx + 3.4} ${eyeY - 0.4}M${rx + 3.6} ${eyeY - 1}C${rx + 1} ${eyeY + 0.6} ${rx - 1.6} ${eyeY + 0.6} ${rx - 3.4} ${eyeY - 0.4}`}
          stroke={INK}
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      </>
    );
  }

  return (
    <>
      <SoftDogBlush eyeY={eyeY} offsetX={offsetX} />
      {expr === 'alert' && (
        <path
          d={`M${lx - 3.2} ${eyeY - 5}L${lx + 2.4} ${eyeY - 6.3}M${rx + 3.2} ${eyeY - 5}L${rx - 2.4} ${eyeY - 6.3}`}
          stroke={INK}
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      )}
      <ellipse cx={lx} cy={eyeY} rx="3.1" ry="3.4" fill={INK} />
      <ellipse cx={rx} cy={eyeY} rx="3.1" ry="3.4" fill={INK} />
      {irisColor && (
        <>
          <path
            d={`M${lx - 1.9} ${eyeY + 1.3}Q${lx} ${eyeY + 2.9} ${lx + 1.9} ${eyeY + 1.3}`}
            stroke={irisColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${rx - 1.9} ${eyeY + 1.3}Q${rx} ${eyeY + 2.9} ${rx + 1.9} ${eyeY + 1.3}`}
            stroke={irisColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <circle cx={lx - 1.05} cy={eyeY - 1.15} r="1.2" fill="#FFFDF9" />
      <circle cx={rx - 1.05} cy={eyeY - 1.15} r="1.2" fill="#FFFDF9" />
      <circle cx={lx + 1.05} cy={eyeY + 0.95} r="0.5" fill="rgba(255,253,249,0.75)" />
      <circle cx={rx + 1.05} cy={eyeY + 0.95} r="0.5" fill="rgba(255,253,249,0.75)" />
    </>
  );
}

function DogSnout({ y, happy = false }: { y: number; happy?: boolean }) {
  return (
    <>
      {/* Characteristic canine broad rounded nose */}
      <ellipse cx="140" cy={y - 2} rx="4.2" ry="3" fill={INK} />
      <ellipse cx="139" cy={y - 2.9} rx="1.2" ry="0.6" fill="rgba(255,255,255,0.45)" />
      {/* Canine vertical philtrum & smiling jowls */}
      <path
        d={`M140 ${y + 1}V${y + 4}M134 ${y + 3.6}C136.5 ${y + 6.4} 139.5 ${y + 5.6} 140 ${y + 3.6}C140.5 ${y + 5.6} 143.5 ${y + 6.4} 146 ${y + 3.6}`}
        stroke={INK}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {happy && (
        <path
          d={`M137.5 ${y + 5.5}C138.2 ${y + 9.2} 141.8 ${y + 9.2} 142.5 ${y + 5.5}`}
          fill="#D9988C"
          stroke={INK}
          strokeWidth="1.3"
        />
      )}
    </>
  );
}

/**
 * Renders the distinct FCI/AKC-grounded silhouette, ear posture, coat pattern,
 * and tail for all 6 major companion dog breeds.
 */
export function DogBreedBody({ breed, mood }: Pick<DogBreedProps, 'breed' | 'mood'>) {
  const tailClass = mood === 'windy' ? 'cat-wind-sway' : 'cat-tail';

  // 1. 柴犬 (Shiba Inu): red-brown coat + crisp white chest + signature tightly curled tail
  if (breed === 'dog-shiba') {
    return (
      <g>
        {/* Signature curled Shiba donut tail */}
        <path
          className={tailClass}
          style={{ transformOrigin: '170px 148px' }}
          d="M168 152C185 154 198 142 195 128C192 117 180 116 176 124C173 130 179 138 186 134"
          fill="#DC9F6A"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M108 168C106 142 112 123 125 117H155C168 123 174 142 172 168Z"
          fill="#DC9F6A"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M124 119C130 132 150 132 156 119L157 167H123Z" fill="#FAF5EC" />
        <path d="M124 168C124 160 134 160 135 168M145 168C146 160 156 160 156 168" fill="#FAF5EC" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 2. 柯基 (Pembroke Corgi): low-slung long chubby body + white chest ruff + stubby round bobtail
  if (breed === 'dog-corgi') {
    return (
      <g>
        {/* Signature round bobtail / peach rump puff */}
        <circle cx="177" cy="154" r="7.5" fill="#FAF5EC" stroke={INK} strokeWidth="2" />
        <path
          d="M103 168C101 146 108 128 122 122H158C172 128 179 146 177 168Z"
          fill="#DFAB70"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Broad white Corgi chest bib */}
        <path d="M120 123C128 139 152 139 160 123L161 167H119Z" fill="#FFFDF9" />
        {/* Stubby short Corgi legs */}
        <path d="M121 168C121 161 132 161 133 168M147 168C148 161 159 161 159 168" fill="#FFFDF9" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      </g>
    );
  }

  // 3. 金毛 (Golden Retriever): warm golden athletic frame + feathery chest & plumed tail
  if (breed === 'dog-golden') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '172px 154px' }}
          d="M170 158C190 158 202 146 200 130C196 135 190 139 182 143C187 146 184 152 172 152"
          fill="#E2BE83"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M106 168C103 141 111 122 124 117H156C169 122 177 141 174 168Z"
          fill="#E2BE83"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Golden feathered chest fur */}
        <path d="M126 123C132 135 148 135 154 123M132 135L140 142L148 135" fill="#F0D8AC" stroke="#C59F65" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M123 168C123 160 134 160 135 168M145 168C146 160 157 160 157 168" fill="#EBD09F" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 4. 泰迪贵宾 (Toy Poodle): caramel curly pom-pom tail & fluffy curly body
  if (breed === 'dog-poodle') {
    return (
      <g>
        {/* Fluffy pom-pom tail */}
        <circle cx="177" cy="147" r="8.5" fill="#C4895D" stroke={INK} strokeWidth="2" />
        <path
          d="M112 168C108 156 110 144 114 136C112 128 118 120 126 119H154C162 120 168 128 166 136C170 144 172 156 168 168Z"
          fill="#C4895D"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Subtle curly texture */}
        <path d="M126 136C129 133 133 134 134 137M146 142C149 139 153 140 154 143" stroke="#9B653E" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M125 168C125 161 135 161 136 168M144 168C145 161 155 161 155 168" fill="#D1986E" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 5. 哈士奇 (Siberian Husky): charcoal back + white belly + bushy sickle wolf tail
  if (breed === 'dog-husky') {
    return (
      <g>
        <path
          className={tailClass}
          style={{ transformOrigin: '170px 152px' }}
          d="M168 157C190 157 204 143 199 122C196 112 186 114 184 124C183 134 178 145 170 147"
          fill="#636970"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path d="M189 121C194 125 196 135 191 144" stroke="#F7F5F0" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M108 168C105 142 112 122 125 117H155C168 122 175 142 172 168Z"
          fill="#636970"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M123 119C129 132 151 132 157 119L159 167H121Z" fill="#FAF8F4" />
        <path d="M124 168C124 160 134 160 135 168M145 168C146 160 156 160 156 168" fill="#FAF8F4" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // 6. 比熊 (Bichon Frise): pure white powder-puff fluffy body + jaunty white plumed tail
  return (
    <g>
      <path
        className={tailClass}
        style={{ transformOrigin: '170px 148px' }}
        d="M168 154C185 154 195 140 190 126C187 118 177 120 177 129C177 137 174 143 168 145"
        fill="#FFFDF9"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M110 168C105 156 107 143 112 135C110 127 117 120 126 119H154C163 120 170 127 168 135C173 143 175 156 170 168Z"
        fill="#FFFDF9"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M124 168C124 161 134 161 135 168M145 168C146 161 156 161 156 168" fill="#FFFDF9" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function DogBreedHead({ breed, mood, isSleeping = false, hideMouth = false, hideEyes = false }: DogBreedProps) {
  const expr = resolvePetExpression(mood, isSleeping);

  // 1. 柴犬 (Shiba Inu): thick small erect triangular ears + white urajiro cheeks + white dot eyebrows
  if (breed === 'dog-shiba') {
    return (
      <g>
        <path
          d="M110 101C108 89 112 77 116 66L128 76C134 74.5 146 74.5 152 76L164 66C168 77 172 89 170 101C167 113 155 120 140 120C125 120 113 113 110 101Z"
          fill="#DC9F6A"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Inner ears */}
        <path d="M116 78L118 70L124 76M164 78L162 70L156 76" fill="#F6E9D7" />
        {/* Signature Shiba urajiro white lower face & cheeks */}
        <path
          d="M111.5 101C118 96 127 97 132 100C136 96 144 96 148 100C153 97 162 96 168.5 101C165 113 154 119.5 140 119.5C126 119.5 115 113 111.5 101Z"
          fill="#FAF5EC"
        />
        {/* Re-stroke outline */}
        <path
          d="M110 101C108 89 112 77 116 66L128 76C134 74.5 146 74.5 152 76L164 66C168 77 172 89 170 101C167 113 155 120 140 120C125 120 113 113 110 101Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Signature white Shiba dot eyebrows */}
        <ellipse cx="130" cy="86.5" rx="3.2" ry="2.2" fill="#FFFDF9" />
        <ellipse cx="150" cy="86.5" rx="3.2" ry="2.2" fill="#FFFDF9" />
        {!hideEyes && <DogEyes expr={expr} eyeY={94} offsetX={10} />}
        {!hideMouth && <DogSnout y={105} happy={expr === 'happy'} />}
      </g>
    );
  }

  // 2. 柯基 (Corgi): oversized rounded fox ears + white blaze stripe down forehead
  if (breed === 'dog-corgi') {
    return (
      <g>
        {/* Oversized prominent Corgi fox ears */}
        <path
          d="M114 96C106 82 103 65 109 61C115 57 125 68 129 79C135 77.5 145 77.5 151 79C155 68 165 57 171 61C177 65 174 82 166 96C167 109 156 123 140 123C124 123 113 109 114 96Z"
          fill="#DFAB70"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Pinkish-cream inner ears */}
        <path d="M115 86C111 76 110 67 113 66C116 65 122 72 124 80Z" fill="#F2D7C7" />
        <path d="M165 86C169 76 170 67 167 66C164 65 158 72 156 80Z" fill="#F2D7C7" />
        {/* Signature white forehead blaze + white muzzle */}
        <path
          d="M137 78H143L146 98C154 99 162 103 164 108C160 118 151 122.5 140 122.5C129 122.5 120 118 116 108C118 103 126 99 134 98Z"
          fill="#FFFDF9"
        />
        <path
          d="M114 96C106 82 103 65 109 61C115 57 125 68 129 79C135 77.5 145 77.5 151 79C155 68 165 57 171 61C177 65 174 82 166 96C167 109 156 123 140 123C124 123 113 109 114 96Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {!hideEyes && <DogEyes expr={expr} eyeY={98} offsetX={10.5} />}
        {!hideMouth && <DogSnout y={109} happy={expr === 'happy' || expr === 'calm'} />}
      </g>
    );
  }

  // 3. 金毛 (Golden Retriever): broad skull + gentle folded drop ears + warm smiling muzzle
  if (breed === 'dog-golden') {
    return (
      <g>
        {/* Soft medium-large drop ears hanging beside cheeks */}
        <path
          d="M114 82C104 86 101 101 104 114C106 119 113 119 116 112"
          fill="#D4A968"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M166 82C176 86 179 101 176 114C174 119 167 119 164 112"
          fill="#D4A968"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Broad warm Golden head */}
        <path
          d="M113 96C113 79 124 72 140 72C156 72 167 79 167 96C167 112 156 120 140 120C124 120 113 112 113 96Z"
          fill="#E5C38A"
          stroke={INK}
          strokeWidth="2.1"
        />
        {/* Lighter warm cream muzzle */}
        <ellipse cx="140" cy="108" rx="16" ry="10.5" fill="#F2DEC0" />
        {!hideEyes && <DogEyes expr={expr} eyeY={93} offsetX={10.5} />}
        {!hideMouth && <DogSnout y={105} happy={expr === 'happy' || expr === 'calm'} />}
      </g>
    );
  }

  // 4. 泰迪贵宾 (Toy Poodle): caramel cloud-curly topknot + fluffy round drop ears
  if (breed === 'dog-poodle') {
    return (
      <g>
        {/* Fluffy curly drop ears */}
        <path
          d="M114 86C104 88 100 97 104 106C101 112 106 119 113 117C116 116 118 113 118 109"
          fill="#B97D51"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M166 86C176 88 180 97 176 106C179 112 174 119 167 117C164 116 162 113 162 109"
          fill="#B97D51"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Cloud-curly Poodle round head */}
        <path
          d="M116 98C113 91 116 83 122 80C125 73 132 70 140 71C148 70 155 73 158 80C164 83 167 91 164 98C166 108 158 119 140 120C122 119 114 108 116 98Z"
          fill="#C98E62"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Fluffy curl crest lines */}
        <path d="M132 78C135 75 140 75 142 78M145 79C148 77 152 78 153 81" stroke="#9B653E" strokeWidth="1.5" strokeLinecap="round" />
        {/* Round teddy snout */}
        <ellipse cx="140" cy="107" rx="13" ry="9" fill="#D59D73" />
        {!hideEyes && <DogEyes expr={expr} eyeY={95} offsetX={9.5} />}
        {!hideMouth && <DogSnout y={105} happy={expr === 'happy'} />}
      </g>
    );
  }

  // 5. 哈士奇 (Siberian Husky): tall pointed wolf ears + charcoal trefoil mask + icy blue almond eyes
  if (breed === 'dog-husky') {
    return (
      <g>
        <path
          d="M112 100C110 88 112 75 117 62L130 75C135 73.5 145 73.5 150 75L163 62C168 75 170 88 168 100C165 113 154 120 140 120C126 120 115 113 112 100Z"
          fill="#FAF8F4"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* High-contrast charcoal Husky cap & three-flame mask */}
        <path
          d="M117 63L130 75.5C134 74 146 74 150 75.5L163 63C167 74 169 86 168 97C163 93 158 88 152 88C146 88 143 93 140 97C137 93 134 88 128 88C122 88 117 93 112 97C111 86 113 74 117 63Z"
          fill="#5B6168"
        />
        {/* Signature white forehead "three-flame" / fleur-de-lis blaze */}
        <path d="M140 85L137 78L140 81L143 78Z" fill="#FAF8F4" />
        <path d="M134 83L131 79M146 83L149 79" stroke="#FAF8F4" strokeWidth="1.6" strokeLinecap="round" />
        {/* Re-stroke outline */}
        <path
          d="M112 100C110 88 112 75 117 62L130 75C135 73.5 145 73.5 150 75L163 62C168 75 170 88 168 100C165 113 154 120 140 120C126 120 115 113 112 100Z"
          fill="none"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {!hideEyes && <DogEyes expr={expr} eyeY={95} offsetX={10} irisColor="#82A9C0" slanted />}
        {!hideMouth && <DogSnout y={106} happy={expr === 'happy'} />}
      </g>
    );
  }

  // 6. 比熊 (Bichon Frise): unmistakable pure-white round marshmallow cloud head + dark three-dot face
  return (
    <g>
      <path
        d="M110 98C106 90 109 80 117 77C121 69 131 66 140 68C149 66 159 69 163 77C171 80 174 90 170 98C173 108 166 119 154 119C149 122 131 122 126 119C114 119 107 108 110 98Z"
        fill="#FFFDF9"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Subtle hidden drop-ear fluff creases */}
      <path d="M116 91C114 98 114 105 117 110M164 91C166 98 166 105 163 110" stroke="#DDD4C8" strokeWidth="1.5" strokeLinecap="round" />
      {!hideEyes && <DogEyes expr={expr} eyeY={95} offsetX={10} />}
      {!hideMouth && <DogSnout y={104} happy={expr === 'happy'} />}
    </g>
  );
}
