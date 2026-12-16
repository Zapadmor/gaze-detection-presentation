\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{report-UTC}[2026/12/16 Classe de rapport UTC (adaptée de LaTeX-UTC, licence BSD-2)]

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Options de la classe
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\newif\if@noUTCcolors
\@noUTCcolorsfalse

\DeclareOption{noUTCcolors}{
	\@noUTCcolorstrue
}

\ProcessOptions\relax

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Classe de base
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\LoadClass[a4paper,12pt]{article}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Encodage et langue
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage[T1]{fontenc}
\RequirePackage[utf8]{inputenc}
\RequirePackage[french]{babel}
\RequirePackage{lmodern}
\RequirePackage{textcomp}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Mise en page
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage[
a4paper,
margin=2.5cm,
headheight=14pt,
headsep=7mm,
footskip=12mm,
marginparwidth=2cm
]{geometry}

\RequirePackage{fancyhdr}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Mathématiques
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{amsmath}
\RequirePackage{amssymb}
\RequirePackage{mathtools}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Figures et tableaux
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{graphicx}
\RequirePackage{float}
\RequirePackage{multicol}
\RequirePackage{multirow}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Listes
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{enumitem}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Code source
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{listings}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Couleurs
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{xcolor}
\RequirePackage{titlesec}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% TikZ
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{tikz}
\usetikzlibrary{calc}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Divers
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{xspace}
\RequirePackage{titling}
\RequirePackage{todonotes}
\RequirePackage[normalem]{ulem}
\RequirePackage{subfiles}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Algorithmes
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

% algorithm2e retiré : non utilisé

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% PDF
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage[final]{pdfpages}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Couleurs UTC
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\RequirePackage{Graphismes-UTC/couleurs/couleurs_UTC}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Hyperliens
% hyperref doit rester vers la fin
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\PassOptionsToPackage{hyphens}{url}
\RequirePackage[
pagebackref,
colorlinks=true,
linkcolor=black,
citecolor=vertRechercheUTC,
urlcolor=bleuFormationUTC
]{hyperref}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Configuration des listings
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\renewcommand{\lstlistingname}{Programme}
\renewcommand{\lstlistlistingname}{Liste des programmes}

\lstset{
	language=C,
	basicstyle=\ttfamily\small,
	keywordstyle=\bfseries\color{bleuFormationUTC!75!black},
	commentstyle=\itshape\color{grisUTC},
	stringstyle=\color{orangePedagogieUTC!80!black},
	numbers=left,
	numberstyle=\tiny,
	numbersep=8pt,
	stepnumber=1,
	frame=single,
	backgroundcolor=\color{jauneClairUTC!38!white},
	rulecolor=\color{grisClairUTC},
	breaklines=true,
	breakatwhitespace=false,
	showstringspaces=false,
	tabsize=4,
	captionpos=b,
	columns=fullflexible,
	keepspaces=true
}

\lstdefinestyle{splint}{
	language={},
	inputencoding=utf8,
	extendedchars=true,
	basicstyle=\ttfamily\footnotesize,
	keywordstyle=\color{black},
	commentstyle=\color{black},
	stringstyle=\color{black},
	backgroundcolor=\color{grisClairUTC!28!white},
	rulecolor=\color{grisUTC},
	numbers=none,
	frame=single
}

% Espacement du corps du rapport.
\linespread{1.12}
\renewcommand{\arraystretch}{1.12}

% Hiérarchie des titres pour un rapport à une colonne.
\titleformat{\section}
  {\normalfont\large\bfseries\color{grisUTC}}
  {\thesection}{0.65em}{}
\titleformat{\subsection}
  {\normalfont\normalsize\bfseries\color{grisUTC}}
  {\thesubsection}{0.65em}{}
\titleformat{\subsubsection}
  {\normalfont\normalsize\itshape\color{grisUTC}}
  {\thesubsubsection}{0.65em}{}
\titlespacing*{\section}{0pt}{3ex plus .6ex minus .2ex}{1.5ex}
\titlespacing*{\subsection}{0pt}{2.4ex plus .5ex minus .2ex}{1.1ex}
\titlespacing*{\subsubsection}{0pt}{1.6ex plus .3ex minus .2ex}{.6ex}
\setlength{\parindent}{0pt}
\setlength{\parskip}{.55em plus .1em minus .04em}
\raggedbottom
\widowpenalty=10000
\clubpenalty=10000

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Variable UV
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\newcommand{\theUV}{}
\newcommand{\theHeadTitle}{}
\newcommand{\HeadTitle}[1]{\renewcommand{\theHeadTitle}{#1}}
\newcommand{\UV}[1]{%
	\renewcommand{\theUV}{#1}%
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Couleurs / puces / titres
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\if@noUTCcolors

% Mode sans couleurs UTC
\definecolor{jauneUTC}{RGB}{0,0,0}
\definecolor{grisUTC}{RGB}{0,0,0}
\definecolor{grisClairUTC}{RGB}{0,0,0}

\else

% Puces des listes
\setlist[itemize,1]{
	label=\textcolor{jauneUTC}{\textbullet}
}

\setlist[itemize,2]{
	label=\textcolor{grisUTC}{\textbullet}
}

% Commande de soulignement des sections
\newcommand{\sectionuline}{%
	\bgroup
	\markoverwith{%
		\textcolor{jauneUTC}{%
			\rule[-0.5ex]{0.1mm}{0.5mm}%
		}%
	}%
	\ULon
}

% La commande standard \section est conservée : elle gère notamment la forme
% non numérotée \section* utilisée par \tableofcontents.

\fi

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% En-tête et pied de page
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\pagestyle{fancy}
\fancyhf{}

\renewcommand{\headrulewidth}{0.4pt}
\renewcommand{\footrulewidth}{0pt}
\renewcommand{\headrule}{%
  {\color{jauneUTC}\hrule width\headwidth height\headrulewidth\vskip-\headrulewidth}%
}

% En-tête stable et court ; pagination seule en pied de page.
\fancyhead[L]{\small\color{grisUTC}\theHeadTitle}
\fancyhead[R]{\small\color{grisUTC}\theUV}
\fancyfoot[C]{\small\thepage}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Nom des sections dans l'en-tête
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\renewcommand{\sectionmark}[1]{%
	\markboth{\thesection\quad #1}{\thesection\quad #1}%
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Environnement abstract personnalisé
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\newenvironment{myabstract}
{%
	\begin{quote}
		\begin{center}
			\bfseries
		}
		{%
		\end{center}
	\end{quote}
}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Fin de la classe
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\endinput
