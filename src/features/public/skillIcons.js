import { FaAws, FaChartBar, FaCloud, FaCogs, FaDatabase, FaFileExcel, FaJava, FaMicrosoft, FaProjectDiagram, FaRobot, FaTable } from 'react-icons/fa';
import { IoLogoTableau } from 'react-icons/io5';
import {
  SiApacheairflow, SiApachekafka, SiApachespark, SiDatabricks, SiDocker, SiGit, SiGithub, SiGooglebigquery, SiGooglecloud, SiHtml5,
  SiJavascript, SiJenkins, SiJira, SiJupyter, SiLinux, SiLooker, SiMetabase, SiMongodb, SiMysql, SiNodedotjs, SiNumpy, SiPandas,
  SiPostgresql, SiPostman, SiPython, SiR, SiReact, SiScikitlearn, SiSnowflake, SiSpringboot, SiTensorflow, SiTypescript,
} from 'react-icons/si';

// Matched against the skill name, first match wins. Skills with no match get a neutral gear icon.
const RULES = [
  [/tableau/i, IoLogoTableau], [/power\s*-?bi|powerbi/i, FaChartBar], [/looker/i, SiLooker], [/metabase/i, SiMetabase],
  [/excel|spreadsheet/i, FaFileExcel], [/snowflake/i, SiSnowflake], [/big\s*query/i, SiGooglebigquery], [/databricks/i, SiDatabricks],
  [/redshift|warehous/i, FaDatabase], [/postgres/i, SiPostgresql], [/mysql/i, SiMysql], [/mongo/i, SiMongodb],
  [/\bsql\b|database|oracle|rdbms/i, FaDatabase], [/pandas/i, SiPandas], [/numpy/i, SiNumpy], [/scikit|sklearn/i, SiScikitlearn],
  [/tensorflow/i, SiTensorflow], [/jupyter/i, SiJupyter], [/python/i, SiPython], [/\bR\b/, SiR], [/spark/i, SiApachespark],
  [/airflow/i, SiApacheairflow], [/kafka/i, SiApachekafka], [/jenkins/i, SiJenkins], [/docker/i, SiDocker], [/github/i, SiGithub],
  [/\bgit\b/i, SiGit], [/jira/i, SiJira], [/postman/i, SiPostman], [/linux|unix|shell|bash/i, SiLinux],
  [/\baws\b|amazon|s3|glue|lambda/i, FaAws], [/gcp|google cloud/i, SiGooglecloud], [/azure|microsoft/i, FaMicrosoft], [/cloud/i, FaCloud],
  [/spring/i, SiSpringboot], [/java\b/i, FaJava], [/node/i, SiNodedotjs], [/typescript/i, SiTypescript], [/javascript|\bjs\b/i, SiJavascript],
  [/react/i, SiReact], [/html/i, SiHtml5], [/\bai\b|llm|gpt|claude|machine learning|ml\b|automation|prompt/i, FaRobot],
  [/etl|elt|pipeline|dbt|transform|orchestrat/i, FaProjectDiagram], [/report|dashboard|visuali|bi\b|analytics/i, FaChartBar], [/data model|schema/i, FaTable],
];

export function skillIcon(name) {
  const hit = RULES.find(([re]) => re.test(String(name || '')));
  return hit ? hit[1] : FaCogs;
}
