import { useParams } from 'react-router';
import { usePlan } from '../../platform/store';

export const usePlanParam = () => usePlan(useParams().planId);
